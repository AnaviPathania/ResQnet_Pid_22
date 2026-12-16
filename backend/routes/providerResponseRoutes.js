
const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken, authorizeRoles } = require("../middleware/authMiddleware");



// GET PROVIDER'S MATCHED EMERGENCY REQUESTS
router.get(
    "/inbox",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        try {
            const [requests] = await db.query(
                `SELECT
                    er.request_id,
                    er.public_request_code,
                    er.emergency_type,
                    er.description,
                    er.location_text,
                    er.area,
                    er.city,
                    er.request_status,

                    ri.request_item_id,
                    ri.resource_id,
                    r.resource_name,
                    r.resource_type,
                    r.unit_name,
                    ri.blood_group,
                    ri.requested_quantity,
                    ri.fulfilled_quantity,
                    ri.item_status,

                    COALESCE(pending_reservations.outstanding_quantity, 0)
                        AS outstanding_reserved_quantity,

                    GREATEST(
                        ri.requested_quantity
                        - ri.fulfilled_quantity
                        - COALESCE(pending_reservations.outstanding_quantity, 0),
                        0
                    ) AS remaining_demand,

                    p.provider_id,
                    p.provider_name,
                    p.provider_type,

                    i.inventory_id,
                    i.available_quantity,

                   pr.response_status,
                   pr.offered_quantity

                FROM provider_users pu

                JOIN users u
                    ON u.user_id = pu.user_id

                JOIN providers p
                    ON p.provider_id = pu.provider_id

                JOIN inventory i
                    ON i.provider_id = p.provider_id

                JOIN resources r
                    ON r.resource_id = i.resource_id

                JOIN request_items ri
                    ON ri.resource_id = i.resource_id
                   AND ri.blood_group <=> i.blood_group

                JOIN emergency_requests er
                    ON er.request_id = ri.request_id

                LEFT JOIN provider_responses pr
                        ON pr.request_item_id = ri.request_item_id
                    AND pr.provider_id = p.provider_id

                    LEFT JOIN (
                        SELECT
                            pr2.request_item_id,
                            SUM(
                                GREATEST(
                                    rs.reserved_quantity - COALESCE(ff.fulfilled_quantity, 0),
                                    0
                                )
                            ) AS outstanding_quantity
                        FROM reservations rs
                        JOIN provider_responses pr2
                            ON pr2.response_id = rs.response_id
                        LEFT JOIN (
                            SELECT
                                reservation_id,
                                SUM(fulfilled_quantity) AS fulfilled_quantity
                            FROM reservation_fulfilments
                            GROUP BY reservation_id
                        ) ff
                            ON ff.reservation_id = rs.reservation_id
                        WHERE rs.reservation_status = 'confirmed'
                        AND rs.legacy_fulfilment_accounted = 0
                        GROUP BY pr2.request_item_id
                    ) pending_reservations
                        ON pending_reservations.request_item_id = ri.request_item_id

                    WHERE pu.user_id = ?
                  AND u.role = 'provider'
                  AND u.is_active = TRUE
                  AND p.is_active = TRUE
                  AND p.verification_status = 'verified'

                  AND er.request_status IN (
                      'pending',
                      'partially_fulfilled'
                  )

                  AND ri.item_status NOT IN (
                      'fulfilled',
                      'cancelled',
                      'unfulfilled'
                  )

                ORDER BY er.request_id DESC,
                         ri.request_item_id,
                         p.provider_id`,
                [req.user.user_id]
            );

            res.json({
                success: true,
                requests
            });

        } catch (error) {
            console.error("Provider inbox error:", error);

            res.status(500).json({
                success: false,
                message: "Could not fetch emergency requests"
            });
        }
    }
);

// Provider accepts or rejects an emergency request.
// Acceptance and reservation happen in the SAME transaction.
router.post("/", authenticateToken, authorizeRoles("provider"), async (req, res) => {
    const {
        request_item_id,
        provider_id,
        response_status,
        offered_quantity,
        message
    } = req.body;

    if (
        !Number.isInteger(request_item_id) ||
        request_item_id <= 0 ||
        !Number.isInteger(provider_id) ||
        provider_id <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid request item or provider ID."
        });
    }

    if (!["accepted", "rejected"].includes(response_status)) {
        return res.status(400).json({
            success: false,
            message: "Response must be accepted or rejected."
        });
    }

    if (
        !Number.isInteger(offered_quantity) ||
        offered_quantity < 0 ||
        (response_status === "accepted" && offered_quantity <= 0) ||
        (response_status === "rejected" && offered_quantity !== 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid offered quantity."
        });
    }

    if (
        message !== undefined &&
        message !== null &&
        (typeof message !== "string" || message.length > 500)
    ) {
        return res.status(400).json({
            success: false,
            message: "Message must not exceed 500 characters."
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Lock the request item to serialize reservations for this item.
        const [items] = await connection.query(
            `SELECT
                ri.request_item_id,
                ri.request_id,
                ri.resource_id,
                ri.blood_group,
                ri.requested_quantity,
                ri.fulfilled_quantity,
                ri.item_status,
                er.request_status
             FROM request_items ri
             JOIN emergency_requests er
                ON er.request_id = ri.request_id
             WHERE ri.request_item_id = ?
             FOR UPDATE`,
            [request_item_id]
        );

        if (items.length === 0) {
            throw new Error("Request item not found.");
        }

        const item = items[0];

        if (
            ["fulfilled", "unfulfilled", "cancelled"].includes(item.item_status) ||
            ["fulfilled", "unfulfilled", "cancelled"].includes(item.request_status)
        ) {
            throw new Error("This request is no longer accepting provider responses.");
        }

        // Verify provider assignment, account status and facility verification.
        const [facilities] = await connection.query(
            `SELECT p.provider_id
             FROM providers p
             JOIN provider_users pu
                ON pu.provider_id = p.provider_id
             JOIN users u
                ON u.user_id = pu.user_id
             WHERE p.provider_id = ?
               AND u.user_id = ?
               AND u.role = 'provider'
               AND u.is_active = TRUE
               AND p.is_active = TRUE
               AND p.verification_status = 'verified'
             LIMIT 1
             FOR UPDATE`,
            [provider_id, req.user.user_id]
        );

        if (facilities.length === 0) {
            throw new Error("You are not authorized for this verified provider facility.");
        }

        // Find the exact matching inventory row.
        const [inventoryRows] = await connection.query(
            `SELECT inventory_id, available_quantity
             FROM inventory
             WHERE provider_id = ?
               AND resource_id = ?
               AND blood_group <=> ?
             FOR UPDATE`,
            [provider_id, item.resource_id, item.blood_group]
        );

        if (inventoryRows.length === 0) {
            throw new Error("Matching provider inventory not found.");
        }

        const inventory = inventoryRows[0];

        // Existing response, if any.
        const [existing] = await connection.query(
            `SELECT response_id, response_status
             FROM provider_responses
             WHERE request_item_id = ?
               AND provider_id = ?
             FOR UPDATE`,
            [request_item_id, provider_id]
        );

        if (existing.length > 0) {
            const [previousReservations] = await connection.query(
                `SELECT reservation_id
                 FROM reservations
                 WHERE response_id = ?
                   AND reservation_status IN ('confirmed', 'fulfilled')
                 LIMIT 1
                 FOR UPDATE`,
                [existing[0].response_id]
            );

            if (previousReservations.length > 0) {
                throw new Error("This provider response already has a reservation.");
            }
        }

        // Count outstanding NEW reservations.
        // Legacy reservations are excluded because their quantities
        // were already counted by the old implementation.
        const [reservedRows] = await connection.query(
            `SELECT COALESCE(
                SUM(
                    r.reserved_quantity -
                    COALESCE(f.fulfilled_quantity, 0)
                ), 0
             ) AS outstanding_quantity
             FROM reservations r
             JOIN provider_responses pr
                ON pr.response_id = r.response_id
             LEFT JOIN (
                SELECT reservation_id, SUM(fulfilled_quantity) AS fulfilled_quantity
                FROM reservation_fulfilments
                GROUP BY reservation_id
             ) f ON f.reservation_id = r.reservation_id
             WHERE pr.request_item_id = ?
               AND r.reservation_status = 'confirmed'
               AND r.legacy_fulfilment_accounted = 0`,
            [request_item_id]
        );

        const outstandingReserved = Number(
            reservedRows[0].outstanding_quantity
        );

        const remainingDemand =
            Number(item.requested_quantity) -
            Number(item.fulfilled_quantity) -
            outstandingReserved;

        if (remainingDemand <= 0) {
            throw new Error("This request item has no remaining unreserved demand.");
        }

        if (response_status === "accepted") {
            if (offered_quantity > remainingDemand) {
                throw new Error("Offer exceeds the remaining unreserved demand.");
            }

            if (offered_quantity > inventory.available_quantity) {
                throw new Error("Insufficient available inventory for this offer.");
            }
        }

        // Save or update the provider response.
        await connection.query(
            `INSERT INTO provider_responses
                (request_item_id, provider_id, response_status,
                 offered_quantity, response_message, responded_at)
             VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
             ON DUPLICATE KEY UPDATE
                response_status = VALUES(response_status),
                offered_quantity = VALUES(offered_quantity),
                response_message = VALUES(response_message),
                responded_at = CURRENT_TIMESTAMP`,
            [
                request_item_id,
                provider_id,
                response_status,
                offered_quantity,
                message || null
            ]
        );

        const [savedResponses] = await connection.query(
            `SELECT response_id
             FROM provider_responses
             WHERE request_item_id = ?
               AND provider_id = ?`,
            [request_item_id, provider_id]
        );

        const responseId = savedResponses[0].response_id;
        let reservationId = null;
        let remainingInventory = inventory.available_quantity;

        if (response_status === "accepted") {
            // Reserve inventory automatically.
            await connection.query(
                `UPDATE inventory
                 SET available_quantity = available_quantity - ?
                 WHERE inventory_id = ?
                   AND available_quantity >= ?`,
                [offered_quantity, inventory.inventory_id, offered_quantity]
            );

            const [reservation] = await connection.query(
                `INSERT INTO reservations
                    (response_id, reserved_quantity, reservation_status,
                     legacy_fulfilment_accounted)
                 VALUES (?, ?, 'confirmed', 0)`,
                [responseId, offered_quantity]
            );

            reservationId = reservation.insertId;
            remainingInventory =
                Number(inventory.available_quantity) - offered_quantity;
        }

        await connection.query(
            `INSERT INTO request_history
                (request_id, request_item_id, actor_user_id,
                 action_type, old_status, new_status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                item.request_id,
                request_item_id,
                req.user.user_id,
                response_status === "accepted"
                    ? "provider_accepted_and_reserved"
                    : "provider_rejected",
                existing.length ? existing[0].response_status : null,
                response_status,
                response_status === "accepted"
                    ? `Provider reserved quantity ${offered_quantity}. Reservation ID ${reservationId}.`
                    : (message || "Provider rejected the request.")
            ]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: response_status === "accepted"
                ? "Request accepted and inventory reserved successfully."
                : "Request rejected successfully.",
            response_id: responseId,
            reservation_id: reservationId,
            request_item_id,
            provider_id,
            response_status,
            offered_quantity,
            remaining_inventory: remainingInventory
        });

    } catch (error) {
        if (connection) await connection.rollback();

        const clientErrorMessages = [
            "Request item not found.",
            "This request is no longer accepting provider responses.",
            "You are not authorized for this verified provider facility.",
            "Matching provider inventory not found.",
            "This provider response already has a reservation.",
            "This request item has no remaining unreserved demand.",
            "Offer exceeds the remaining unreserved demand.",
            "Insufficient available inventory for this offer."
        ];

        const isClientError = clientErrorMessages.includes(error.message);

        console.error("Provider response error:", error);

        return res.status(isClientError ? 400 : 500).json({
            success: false,
            message: isClientError
                ? error.message
                : "Could not record provider response."
        });

    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
