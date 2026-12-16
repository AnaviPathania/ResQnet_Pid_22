
const express = require("express");
const router = express.Router();
const db = require("../db");



// Get all emergency requests with their requested resources
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                er.request_id,
                er.public_request_code,
                er.emergency_type,
                er.description,
                er.location_text,
                er.area,
                er.city,
                er.request_status,
                er.created_at,

                ri.request_item_id,
                ri.resource_id,
                r.resource_name,
                ri.blood_group,
                ri.requested_quantity,
                ri.fulfilled_quantity,
                ri.item_status

             FROM emergency_requests er

             LEFT JOIN request_items ri
                ON er.request_id = ri.request_id

             LEFT JOIN resources r
                ON ri.resource_id = r.resource_id

             ORDER BY er.created_at DESC, er.request_id DESC`
        );

        const requestsMap = new Map();

        for (const row of rows) {
            if (!requestsMap.has(row.request_id)) {
                requestsMap.set(row.request_id, {
                    request_id: row.request_id,
                    public_request_code: row.public_request_code,
                    emergency_type: row.emergency_type,
                    description: row.description,
                    location_text: row.location_text,
                    area: row.area,
                    city: row.city,
                    request_status: row.request_status,
                    created_at: row.created_at,
                    items: []
                });
            }

            if (row.request_item_id !== null) {
                requestsMap.get(row.request_id).items.push({
                    request_item_id: row.request_item_id,
                    resource_id: row.resource_id,
                    resource_name: row.resource_name,
                    blood_group: row.blood_group,
                    requested_quantity: row.requested_quantity,
                    fulfilled_quantity: row.fulfilled_quantity,
                    item_status: row.item_status
                });
            }
        }

        res.json({
            success: true,
            total: requestsMap.size,
            requests: Array.from(requestsMap.values())
        });

    } catch (error) {
        console.error("Emergency history error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch emergency request history"
        });
    }
});


// Create one emergency request with multiple resource requirements
router.post("/", async (req, res) => {
    const {
        emergency_type,
        description,
        location_text,
        area,
        city,
        items
    } = req.body;

    if (!emergency_type || !location_text || !area || !city) {
        return res.status(400).json({
            success: false,
            message: "Emergency type and location details are required"
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one resource is required"
        });
    }

    for (const item of items) {
        if (
            !Number.isInteger(item.resource_id) ||
            item.resource_id <= 0 ||
            !Number.isInteger(item.requested_quantity) ||
            item.requested_quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Each resource must have a valid ID and positive quantity"
            });
        }

        if (
            item.blood_group !== undefined &&
            item.blood_group !== null &&
            typeof item.blood_group !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid blood group"
            });
        }
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const publicCode =
            "RQ-" + Date.now().toString();

        const [requestResult] = await connection.query(
            `INSERT INTO emergency_requests
             (public_request_code, emergency_type, description,
              location_text, area, city, request_status)
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [
                publicCode,
                emergency_type,
                description || null,
                location_text,
                area,
                city
            ]
        );

        const requestId = requestResult.insertId;

        for (const item of items) {
            const [resourceRows] = await connection.query(
                `SELECT resource_id
                 FROM resources
                 WHERE resource_id = ?`,
                [item.resource_id]
            );

            if (resourceRows.length === 0) {
                throw new Error(
                    `Resource ID ${item.resource_id} does not exist`
                );
            }

            const [itemResult] = await connection.query(
                `INSERT INTO request_items
                 (request_id, resource_id, blood_group,
                  requested_quantity, fulfilled_quantity, item_status)
                 VALUES (?, ?, ?, ?, 0, 'pending')`,
                [
                    requestId,
                    item.resource_id,
                    item.blood_group || null,
                    item.requested_quantity
                ]
            );

            await connection.query(
                `INSERT INTO request_history
                 (request_id, request_item_id, action_type, notes)
                 VALUES (?, ?, 'request_created', ?)`,
                [
                    requestId,
                    itemResult.insertId,
                    "Resource requirement added to emergency request"
                ]
            );
        }

        await connection.query(
            `INSERT INTO request_history
             (request_id, action_type, notes)
             VALUES (?, 'request_created', ?)`,
            [requestId, "Emergency request created"]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Emergency request created successfully",
            request_id: requestId,
            public_request_code: publicCode
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Emergency request error:", error.message);

        res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

module.exports = router;
