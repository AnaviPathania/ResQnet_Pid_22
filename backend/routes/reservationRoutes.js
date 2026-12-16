
const express = require("express");
const router = express.Router();
const db = require("../db");
const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Helper: recalculate request and item statuses using ACTUAL fulfilment.
async function updateRequestStatuses(connection, requestId, requestItemId) {
    const [items] = await connection.query(
        `SELECT request_item_id, requested_quantity, fulfilled_quantity
         FROM request_items
         WHERE request_id = ?
         FOR UPDATE`,
        [requestId]
    );

    for (const item of items) {
        const fulfilled = Number(item.fulfilled_quantity);
        const requested = Number(item.requested_quantity);

        let status = "pending";

        if (fulfilled >= requested) {
            status = "fulfilled";
        } else if (fulfilled > 0) {
            status = "partially_fulfilled";
        }

        await connection.query(
            `UPDATE request_items
             SET item_status = ?
             WHERE request_item_id = ?`,
            [status, item.request_item_id]
        );
    }

    const totalItems = items.length;
    const fulfilledItems = items.filter(
        item => Number(item.fulfilled_quantity) >= Number(item.requested_quantity)
    ).length;

    const totalFulfilled = items.reduce(
        (sum, item) => sum + Number(item.fulfilled_quantity),
        0
    );

    let requestStatus = "pending";

    if (totalItems > 0 && fulfilledItems === totalItems) {
        requestStatus = "fulfilled";
    } else if (totalFulfilled > 0) {
        requestStatus = "partially_fulfilled";
    }

    const [current] = await connection.query(
        `SELECT request_status
         FROM emergency_requests
         WHERE request_id = ?
         FOR UPDATE`,
        [requestId]
    );

    if (current.length === 0) {
        throw new Error("Emergency request not found.");
    }

    const oldStatus = current[0].request_status;

    await connection.query(
        `UPDATE emergency_requests
         SET request_status = ?
         WHERE request_id = ?`,
        [requestStatus, requestId]
    );

    if (oldStatus !== requestStatus) {
        await connection.query(
            `INSERT INTO request_history
                (request_id, request_item_id, actor_user_id,
                 action_type, old_status, new_status, notes)
             VALUES (?, NULL, ?, ?, ?, ?, ?)`,
            [
                requestId,
                null,
                "request_status_updated",
                oldStatus,
                requestStatus,
                "Request status updated after actual fulfilment."
            ]
        );
    }

    return {
        request_status: requestStatus,
        item_status: items.find(
            item => Number(item.request_item_id) === Number(requestItemId)
        )
    };
}

// Verify the logged-in provider owns the reservation's facility.
async function verifyReservationProvider(connection, providerId, userId) {
    const [providers] = await connection.query(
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
        [providerId, userId]
    );

    return providers.length > 0;
}

// RECORD ACTUAL DELIVERY
router.post(
    "/:reservationId/fulfilments",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        const reservationId = Number(req.params.reservationId);
        const { fulfilled_quantity, notes } = req.body;

        if (
            !Number.isSafeInteger(reservationId) ||
            reservationId <= 0 ||
            !Number.isInteger(fulfilled_quantity) ||
            fulfilled_quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID or fulfilment quantity."
            });
        }

        if (
            notes !== undefined &&
            notes !== null &&
            (typeof notes !== "string" || notes.length > 500)
        ) {
            return res.status(400).json({
                success: false,
                message: "Notes must not exceed 500 characters."
            });
        }

        let connection;

        try {
            connection = await db.getConnection();
            await connection.beginTransaction();

            // Lock request item and reservation together.
            const [rows] = await connection.query(
                `SELECT
                    r.reservation_id,
                    r.response_id,
                    r.reserved_quantity,
                    r.reservation_status,
                    r.legacy_fulfilment_accounted,
                    pr.provider_id,
                    pr.request_item_id,
                    ri.request_id,
                    ri.requested_quantity,
                    ri.fulfilled_quantity
                 FROM reservations r
                 JOIN provider_responses pr
                    ON pr.response_id = r.response_id
                 JOIN request_items ri
                    ON ri.request_item_id = pr.request_item_id
                 WHERE r.reservation_id = ?
                 FOR UPDATE`,
                [reservationId]
            );

            if (rows.length === 0) {
                throw new Error("Reservation not found.");
            }

            const reservation = rows[0];

            if (Number(reservation.legacy_fulfilment_accounted) === 1) {
                throw new Error("Legacy reservations cannot receive new fulfilment records.");
            }

            if (reservation.reservation_status !== "confirmed") {
                throw new Error("Only confirmed reservations can be fulfilled.");
            }

            const authorized = await verifyReservationProvider(
                connection,
                reservation.provider_id,
                req.user.user_id
            );

            if (!authorized) {
                throw new Error("You are not authorized for this provider reservation.");
            }

            // Lock the exact inventory row before recording physical delivery.
const [inventoryRows] = await connection.query(
    `SELECT inventory_id, total_quantity
     FROM inventory
     WHERE provider_id = ?
       AND resource_id = ?
       AND blood_group <=> ?
     FOR UPDATE`,
    [
        reservation.provider_id,
        reservation.resource_id,
        reservation.blood_group
    ]
);

if (inventoryRows.length === 0) {
    throw new Error("Matching inventory not found.");
}

const inventory = inventoryRows[0];

if (Number(inventory.total_quantity) < fulfilled_quantity) {
    throw new Error("Physical stock is insufficient for this delivery.");
}

// Actual delivery leaves the facility.
// Available stock stays unchanged because this quantity was reserved earlier.
const [stockUpdate] = await connection.query(
    `UPDATE inventory
     SET total_quantity = total_quantity - ?
     WHERE inventory_id = ?
       AND total_quantity >= ?`,
    [
        fulfilled_quantity,
        inventory.inventory_id,
        fulfilled_quantity
    ]
);

if (stockUpdate.affectedRows !== 1) {
    throw new Error("Could not safely update physical inventory.");
}
            // Calculate how much of this reservation has already been delivered.
            const [previous] = await connection.query(
                `SELECT COALESCE(SUM(fulfilled_quantity), 0) AS total_fulfilled
                 FROM reservation_fulfilments
                 WHERE reservation_id = ?`,
                [reservationId]
            );

            const alreadyDelivered = Number(previous[0].total_fulfilled);
            const outstanding =
                Number(reservation.reserved_quantity) - alreadyDelivered;

            if (fulfilled_quantity > outstanding) {
                throw new Error("Delivery quantity exceeds the outstanding reservation quantity.");
            }

            const newTotalFulfilled =
                Number(reservation.fulfilled_quantity) + fulfilled_quantity;

            if (newTotalFulfilled > Number(reservation.requested_quantity)) {
                throw new Error("Delivery exceeds the requested quantity.");
            }

            // Record actual delivery.
            await connection.query(
                `INSERT INTO reservation_fulfilments
                    (reservation_id, fulfilled_quantity,
                     fulfilled_by_user_id, notes)
                 VALUES (?, ?, ?, ?)`,
                [
                    reservationId,
                    fulfilled_quantity,
                    req.user.user_id,
                    notes || null
                ]
            );

            // Update actual delivered quantity, NOT reserved quantity.
            await connection.query(
                `UPDATE request_items
                 SET fulfilled_quantity = ?
                 WHERE request_item_id = ?`,
                [
                    newTotalFulfilled,
                    reservation.request_item_id
                ]
            );

            const totalDelivered = alreadyDelivered + fulfilled_quantity;

            // Mark reservation fulfilled only when its entire quantity is delivered.
            if (totalDelivered === Number(reservation.reserved_quantity)) {
                await connection.query(
                    `UPDATE reservations
                     SET reservation_status = 'fulfilled'
                     WHERE reservation_id = ?`,
                    [reservationId]
                );
            }

            const statusResult = await updateRequestStatuses(
                connection,
                reservation.request_id,
                reservation.request_item_id
            );

            await connection.query(
                `INSERT INTO request_history
                    (request_id, request_item_id, actor_user_id,
                     action_type, old_status, new_status, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    reservation.request_id,
                    reservation.request_item_id,
                    req.user.user_id,
                    "reservation_fulfilment_recorded",
                    "confirmed",
                    totalDelivered === Number(reservation.reserved_quantity)
                        ? "fulfilled"
                        : "confirmed",
                    `Actual delivery recorded: ${fulfilled_quantity}. Total delivered for reservation: ${totalDelivered}.`
                ]
            );

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: "Actual delivery recorded successfully.",
                reservation_id: reservationId,
                delivered_now: fulfilled_quantity,
                reservation_total_delivered: totalDelivered,
                reservation_remaining:
                    Number(reservation.reserved_quantity) - totalDelivered,
                item_fulfilled_quantity: newTotalFulfilled,
                item_status: statusResult.request_status
                    ? statusResult.item_status
                    : null,
                request_status: statusResult.request_status
            });

        } catch (error) {
            if (connection) await connection.rollback();

            const clientErrors = [
                "Reservation not found.",
                "Legacy reservations cannot receive new fulfilment records.",
                "Only confirmed reservations can be fulfilled.",
                "You are not authorized for this provider reservation.",
                "Delivery quantity exceeds the outstanding reservation quantity.",
                "Delivery exceeds the requested quantity.",
                "Emergency request not found.",
                "Matching inventory not found.",
                "Physical stock is insufficient for this delivery.",
                "Could not safely update physical inventory."
            ];

            const isClientError = clientErrors.includes(error.message);

            console.error("Fulfilment error:", error);

            return res.status(isClientError ? 400 : 500).json({
                success: false,
                message: isClientError
                    ? error.message
                    : "Could not record actual delivery."
            });

        } finally {
            if (connection) connection.release();
        }
    }
);

// CANCEL RESERVATION AND RESTORE UNDELIVERED STOCK
router.post(
    "/:reservationId/cancel",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        const reservationId = Number(req.params.reservationId);

        if (!Number.isSafeInteger(reservationId) || reservationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID."
            });
        }

        let connection;

        try {
            connection = await db.getConnection();
            await connection.beginTransaction();

            const [rows] = await connection.query(
                `SELECT
                    r.reservation_id,
                    r.reserved_quantity,
                    r.reservation_status,
                    r.legacy_fulfilment_accounted,
                    pr.provider_id,
                    pr.request_item_id,
                    ri.request_id,
                    ri.resource_id,
                    ri.blood_group,
                    ri.fulfilled_quantity
                 FROM reservations r
                 JOIN provider_responses pr
                    ON pr.response_id = r.response_id
                 JOIN request_items ri
                    ON ri.request_item_id = pr.request_item_id
                 WHERE r.reservation_id = ?
                 FOR UPDATE`,
                [reservationId]
            );

            if (rows.length === 0) {
                throw new Error("Reservation not found.");
            }

            const reservation = rows[0];

            if (Number(reservation.legacy_fulfilment_accounted) === 1) {
                throw new Error("Legacy reservations cannot be cancelled through this endpoint.");
            }

            if (reservation.reservation_status !== "confirmed") {
                throw new Error("Only confirmed reservations can be cancelled.");
            }

            const authorized = await verifyReservationProvider(
                connection,
                reservation.provider_id,
                req.user.user_id
            );

            if (!authorized) {
                throw new Error("You are not authorized for this provider reservation.");
            }

            const [previous] = await connection.query(
                `SELECT COALESCE(SUM(fulfilled_quantity), 0) AS total_fulfilled
                 FROM reservation_fulfilments
                 WHERE reservation_id = ?`,
                [reservationId]
            );

            const alreadyDelivered = Number(previous[0].total_fulfilled);
            const quantityToRestore =
                Number(reservation.reserved_quantity) - alreadyDelivered;

            if (quantityToRestore < 0) {
                throw new Error("Reservation fulfilment data is inconsistent.");
            }

            // Find and lock exact inventory row.
            const [inventoryRows] = await connection.query(
                `SELECT inventory_id
                 FROM inventory
                 WHERE provider_id = ?
                   AND resource_id = ?
                   AND blood_group <=> ?
                 FOR UPDATE`,
                [
                    reservation.provider_id,
                    reservation.resource_id,
                    reservation.blood_group
                ]
            );

            if (inventoryRows.length === 0) {
                throw new Error("Matching inventory not found.");
            }

            // Restore only stock that has not actually been delivered.
            if (quantityToRestore > 0) {
                await connection.query(
                    `UPDATE inventory
                     SET available_quantity = available_quantity + ?
                     WHERE inventory_id = ?`,
                    [quantityToRestore, inventoryRows[0].inventory_id]
                );
            }

            await connection.query(
                `UPDATE reservations
                 SET reservation_status = 'cancelled'
                 WHERE reservation_id = ?`,
                [reservationId]
            );

            const statusResult = await updateRequestStatuses(
                connection,
                reservation.request_id,
                reservation.request_item_id
            );

            await connection.query(
                `INSERT INTO request_history
                    (request_id, request_item_id, actor_user_id,
                     action_type, old_status, new_status, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    reservation.request_id,
                    reservation.request_item_id,
                    req.user.user_id,
                    "reservation_cancelled",
                    "confirmed",
                    "cancelled",
                    `Reservation cancelled. Restored undelivered quantity: ${quantityToRestore}. Previously delivered: ${alreadyDelivered}.`
                ]
            );

            await connection.commit();

            return res.json({
                success: true,
                message: "Reservation cancelled successfully.",
                reservation_id: reservationId,
                previously_delivered: alreadyDelivered,
                inventory_restored: quantityToRestore,
                request_status: statusResult.request_status
            });

        } catch (error) {
            if (connection) await connection.rollback();

            const clientErrors = [
                "Reservation not found.",
                "Legacy reservations cannot be cancelled through this endpoint.",
                "Only confirmed reservations can be cancelled.",
                "You are not authorized for this provider reservation.",
                "Reservation fulfilment data is inconsistent.",
                "Matching inventory not found.",
                "Emergency request not found."
            ];

            const isClientError = clientErrors.includes(error.message);

            console.error("Cancellation error:", error);

            return res.status(isClientError ? 400 : 500).json({
                success: false,
                message: isClientError
                    ? error.message
                    : "Could not cancel reservation."
            });

        } finally {
            if (connection) connection.release();
        }
    }
);

module.exports = router;
