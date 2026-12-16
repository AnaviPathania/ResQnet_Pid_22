
const express = require("express");
const router = express.Router();
const db = require("../db");
const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// PROVIDER: Update total physical stock safely.
router.put(
    "/:inventoryId",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        const inventoryId = Number(req.params.inventoryId);
        const { total_quantity, reason } = req.body;

        if (!Number.isSafeInteger(inventoryId) || inventoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid inventory ID."
            });
        }

        if (!Number.isInteger(total_quantity) || total_quantity < 0) {
            return res.status(400).json({
                success: false,
                message: "Total quantity must be a non-negative integer."
            });
        }

        if (
            reason !== undefined &&
            reason !== null &&
            (typeof reason !== "string" || reason.length > 500)
        ) {
            return res.status(400).json({
                success: false,
                message: "Reason must not exceed 500 characters."
            });
        }

        let connection;

        try {
            connection = await db.getConnection();
            await connection.beginTransaction();

            // Read the facility ID associated with this inventory row.
            const [initialRows] = await connection.query(
                `SELECT provider_id
                 FROM inventory
                 WHERE inventory_id = ?`,
                [inventoryId]
            );

            if (initialRows.length === 0) {
                throw new Error("Inventory record not found.");
            }

            const providerId = initialRows[0].provider_id;

            // Verify that this logged-in account owns the facility.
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
                [providerId, req.user.user_id]
            );

            if (facilities.length === 0) {
                throw new Error("You are not authorized to update this inventory.");
            }

            // Lock the inventory row before calculating the new availability.
            const [inventoryRows] = await connection.query(
                `SELECT inventory_id, provider_id, resource_id,
                        blood_group, total_quantity, available_quantity
                 FROM inventory
                 WHERE inventory_id = ?
                 FOR UPDATE`,
                [inventoryId]
            );

            if (
                inventoryRows.length === 0 ||
                Number(inventoryRows[0].provider_id) !== Number(providerId)
            ) {
                throw new Error("Inventory record not found.");
            }

            const inventory = inventoryRows[0];
            const previousTotal = Number(inventory.total_quantity);
            const previousAvailable = Number(inventory.available_quantity);

            // Count stock committed to confirmed reservations but not delivered.
            // This includes legacy confirmed reservations too.
            const [reservedRows] = await connection.query(
                `SELECT COALESCE(
                    SUM(
                        GREATEST(
                            r.reserved_quantity -
                            COALESCE(f.fulfilled_quantity, 0),
                            0
                        )
                    ), 0
                 ) AS outstanding_quantity
                 FROM reservations r
                 JOIN provider_responses pr
                    ON pr.response_id = r.response_id
                 LEFT JOIN (
                    SELECT reservation_id,
                           SUM(fulfilled_quantity) AS fulfilled_quantity
                    FROM reservation_fulfilments
                    GROUP BY reservation_id
                 ) f
                    ON f.reservation_id = r.reservation_id
                 WHERE pr.provider_id = ?
                  AND ri.resource_id = ?
                  AND ri.blood_group <=> ?
                   AND r.reservation_status = 'confirmed'`,
                [
    providerId,
    inventory.resource_id,
    inventory.blood_group
]
            );

            const outstandingReserved = Number(
                reservedRows[0].outstanding_quantity
            );

            // Physical stock must cover all outstanding commitments.
        const existingUnavailable =
    Number(inventory.total_quantity) -
    Number(inventory.available_quantity) -
    outstandingReserved;

if (existingUnavailable < 0) {
    throw new Error(
        "Inventory accounting is inconsistent. Please verify stock before updating."
    );
}

const minimumRequired =
    existingUnavailable + outstandingReserved;

if (total_quantity < minimumRequired) {
    throw new Error(
        `Stock cannot be reduced below ${minimumRequired}. Existing commitments and unavailable stock must be protected.`
    );
}

const newAvailable = total_quantity - minimumRequired;

            await connection.query(
                `UPDATE inventory
                 SET total_quantity = ?,
                     available_quantity = ?
                 WHERE inventory_id = ?`,
                [total_quantity, newAvailable, inventoryId]
            );

            // Keep a record of who changed the stock and what changed.
            const auditDetails = {
                provider_id: Number(providerId),
                inventory_id: Number(inventoryId),
                previous_total_quantity: previousTotal,
                new_total_quantity: total_quantity,
                previous_available_quantity: previousAvailable,
                new_available_quantity: newAvailable,
                outstanding_reserved_quantity: outstandingReserved,
                reason: reason || null,
                source: "provider_dashboard"
            };

            await connection.query(
                `INSERT INTO admin_audit_logs
                    (actor_user_id, action_type, entity_type,
                     entity_id, details)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    req.user.user_id,
                    "provider_inventory_adjusted",
                    "inventory",
                    String(inventoryId),
                    JSON.stringify(auditDetails)
                ]
            );

            await connection.commit();

            return res.json({
                success: true,
                message: "Inventory updated successfully.",
                inventory: {
                    inventory_id: Number(inventoryId),
                    total_quantity,
                    available_quantity: newAvailable,
                    outstanding_reserved_quantity: outstandingReserved
                }
            });

        } catch (error) {
            if (connection) await connection.rollback();

            const clientErrors = [
                "Inventory record not found.",
                "You are not authorized to update this inventory."
            ];

            const isClientError =
                clientErrors.includes(error.message) ||
                error.message.startsWith("Stock cannot be reduced below");

            console.error("Inventory update error:", error);

            return res.status(isClientError ? 400 : 500).json({
                success: false,
                message: isClientError
                    ? error.message
                    : "Could not update inventory."
            });

        } finally {
            if (connection) connection.release();
        }
    }
);

module.exports = router;
