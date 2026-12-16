
const express = require("express");
const router = express.Router();
const db = require("../db");
const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// PUBLIC: Get verified, active providers only
router.get("/", async (req, res) => {
    try {
        const [providers] = await db.query(
            `SELECT provider_id, provider_name, provider_type,
                    address, area, city, data_source, verification_status
             FROM providers
             WHERE is_active = TRUE
               AND verification_status = 'verified'
             ORDER BY provider_name`
        );

        res.json({ success: true, providers });
    } catch (error) {
        console.error("Fetch providers error:", error);
        res.status(500).json({
            success: false,
            message: "Could not fetch providers"
        });
    }
});

// PROVIDER: Get only facilities assigned to the logged-in account
router.get(
    "/mine",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        try {
            const [providers] = await db.query(
                `SELECT p.provider_id, p.provider_name, p.provider_type,
                        p.address, p.area, p.city, p.data_source,
                        p.verification_status
                 FROM provider_users pu
                 JOIN providers p ON p.provider_id = pu.provider_id
                 JOIN users u ON u.user_id = pu.user_id
                 WHERE pu.user_id = ?
                   AND u.role = 'provider'
                   AND u.is_active = TRUE
                   AND p.is_active = TRUE
                   AND p.verification_status = 'verified'
                 ORDER BY p.provider_name`,
                [req.user.user_id]
            );

            res.json({ success: true, providers });
        } catch (error) {
            console.error("Fetch assigned providers error:", error);
            res.status(500).json({
                success: false,
                message: "Could not fetch your assigned facilities"
            });
        }
    }
);

// PUBLIC: Get inventory of a verified, active provider
router.get("/:providerId/inventory", async (req, res) => {
    try {
        const providerId = Number(req.params.providerId);

        if (!Number.isInteger(providerId) || providerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        const [inventory] = await db.query(
            `SELECT i.inventory_id, i.provider_id,
                    r.resource_name, r.resource_type, r.unit_name,
                    i.blood_group, i.total_quantity,
                    i.available_quantity, i.last_updated_at
             FROM inventory i
             JOIN resources r ON r.resource_id = i.resource_id
             JOIN providers p ON p.provider_id = i.provider_id
             WHERE i.provider_id = ?
               AND p.is_active = TRUE
               AND p.verification_status = 'verified'
             ORDER BY r.resource_name`,
            [providerId]
        );

        res.json({ success: true, inventory });
    } catch (error) {
        console.error("Fetch provider inventory error:", error);
        res.status(500).json({
            success: false,
            message: "Could not fetch inventory"
        });
    }
});

// PROVIDER: Get inventory only for an assigned facility
router.get(
    "/mine/:providerId/inventory",
    authenticateToken,
    authorizeRoles("provider"),
    async (req, res) => {
        try {
            const providerId = Number(req.params.providerId);

            if (!Number.isInteger(providerId) || providerId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid provider ID"
                });
            }

            const [inventory] = await db.query(
                `SELECT i.inventory_id, i.provider_id,
                        r.resource_name, r.resource_type, r.unit_name,
                        i.blood_group, i.total_quantity,
                        i.available_quantity, i.last_updated_at
                 FROM inventory i
                 JOIN resources r ON r.resource_id = i.resource_id
                 JOIN providers p ON p.provider_id = i.provider_id
                 JOIN provider_users pu ON pu.provider_id = p.provider_id
                 JOIN users u ON u.user_id = pu.user_id
                 WHERE i.provider_id = ?
                   AND pu.user_id = ?
                   AND u.role = 'provider'
                   AND u.is_active = TRUE
                   AND p.is_active = TRUE
                   AND p.verification_status = 'verified'
                 ORDER BY r.resource_name`,
                [providerId, req.user.user_id]
            );

            res.json({ success: true, inventory });
        } catch (error) {
            console.error("Fetch assigned inventory error:", error);
            res.status(500).json({
                success: false,
                message: "Could not fetch assigned facility inventory"
            });
        }
    }
);

module.exports = router;
