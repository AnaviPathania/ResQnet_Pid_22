
const express = require("express");
const router = express.Router();
const db = require("../db");

// Find providers and retrieve complete emergency request progress
router.get("/:requestId/matches", async (req, res) => {
    const requestId = Number(req.params.requestId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid request ID"
        });
    }

    try {
        // 1. Get emergency request
        const [requestRows] = await db.query(
            `SELECT
                request_id,
                public_request_code,
                emergency_type,
                description,
                location_text,
                area,
                city,
                request_status
             FROM emergency_requests
             WHERE request_id = ?`,
            [requestId]
        );

        if (requestRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Emergency request not found"
            });
        }

        // 2. Get requested resource items
        const [items] = await db.query(
            `SELECT
                ri.request_item_id,
                ri.resource_id,
                r.resource_name,
                ri.blood_group,
                ri.requested_quantity,
                ri.fulfilled_quantity,
                ri.item_status
             FROM request_items ri
             JOIN resources r
                ON ri.resource_id = r.resource_id
             WHERE ri.request_id = ?
             ORDER BY ri.request_item_id`,
            [requestId]
        );

        const matches = [];

        // 3. Calculate accounting and find providers for each item
        for (const item of items) {
            const itemId = item.request_item_id;

            // Total confirmed/fulfilled reservations
            const [reservedRows] = await db.query(
                `SELECT COALESCE(SUM(rsv.reserved_quantity), 0)
                    AS reserved_quantity
                 FROM reservations rsv
                 JOIN provider_responses pr
                    ON rsv.response_id = pr.response_id
                 WHERE pr.request_item_id = ?
                   AND rsv.reservation_status IN ('confirmed', 'fulfilled')`,
                [itemId]
            );

            // Quantity accounted for by legacy reservations
            const [legacyRows] = await db.query(
                `SELECT COALESCE(SUM(rsv.reserved_quantity), 0)
                    AS legacy_accounted_quantity
                 FROM reservations rsv
                 JOIN provider_responses pr
                    ON rsv.response_id = pr.response_id
                 WHERE pr.request_item_id = ?
                   AND rsv.reservation_status IN ('confirmed', 'fulfilled')
                   AND rsv.legacy_fulfilment_accounted = 1`,
                [itemId]
            );

            // Actual physical delivery recorded in fulfilment ledger
            const [physicalRows] = await db.query(
                `SELECT COALESCE(SUM(rf.fulfilled_quantity), 0)
                    AS physically_recorded_quantity
                 FROM reservation_fulfilments rf
                 JOIN reservations rsv
                    ON rf.reservation_id = rsv.reservation_id
                 JOIN provider_responses pr
                    ON rsv.response_id = pr.response_id
                 WHERE pr.request_item_id = ?`,
                [itemId]
            );

            // New reservations that are still awaiting delivery
            const [outstandingRows] = await db.query(
                `SELECT COALESCE(
                    SUM(
                        GREATEST(
                            rsv.reserved_quantity -
                            COALESCE((
                                SELECT SUM(rf.fulfilled_quantity)
                                FROM reservation_fulfilments rf
                                WHERE rf.reservation_id = rsv.reservation_id
                            ), 0),
                            0
                        )
                    ), 0
                 ) AS outstanding_new_reserved_quantity
                 FROM reservations rsv
                 JOIN provider_responses pr
                    ON rsv.response_id = pr.response_id
                 WHERE pr.request_item_id = ?
                   AND rsv.reservation_status IN ('confirmed', 'fulfilled')
                   AND rsv.legacy_fulfilment_accounted = 0`,
                [itemId]
            );

            const reservedQuantity = Number(
                reservedRows[0].reserved_quantity
            );

            const legacyAccountedQuantity = Number(
                legacyRows[0].legacy_accounted_quantity
            );

            const physicallyRecordedQuantity = Number(
                physicalRows[0].physically_recorded_quantity
            );

            const outstandingNewReservedQuantity = Number(
                outstandingRows[0].outstanding_new_reserved_quantity
            );

            // Remaining demand not already fulfilled or reserved
            const remainingUnreservedQuantity = Math.max(
                Number(item.requested_quantity) -
                Number(item.fulfilled_quantity) -
                outstandingNewReservedQuantity,
                0
            );

            // 4. Find currently available providers
            const [providers] = await db.query(
                `SELECT
                    p.provider_id,
                    p.provider_name,
                    p.provider_type,
                    p.data_source,
                    p.verification_status,
                    i.inventory_id,
                    i.total_quantity,
                    i.available_quantity,
                    i.last_updated_at
                 FROM inventory i
                 JOIN providers p
                    ON i.provider_id = p.provider_id
                 WHERE i.resource_id = ?
                   AND i.available_quantity > 0
                   AND p.is_active = TRUE
                   AND (
                       ? IS NULL
                       OR i.blood_group = ?
                   )
                 ORDER BY i.available_quantity DESC`,
                [
                    item.resource_id,
                    item.blood_group,
                    item.blood_group
                ]
            );

            matches.push({
                request_item_id: item.request_item_id,
                resource_id: item.resource_id,
                resource_name: item.resource_name,
                blood_group: item.blood_group,
                requested_quantity: Number(item.requested_quantity),
                fulfilled_quantity: Number(item.fulfilled_quantity),
                item_status: item.item_status,

                reserved_quantity: reservedQuantity,
                legacy_accounted_quantity: legacyAccountedQuantity,
                physically_recorded_quantity: physicallyRecordedQuantity,
                outstanding_new_reserved_quantity:
                    outstandingNewReservedQuantity,
                remaining_unreserved_quantity:
                    remainingUnreservedQuantity,

                providers: providers.map(provider => ({
                    ...provider,
                    can_fulfill:
                        Number(provider.available_quantity) >=
                        remainingUnreservedQuantity
                }))
            });
        }

        // 5. Get provider responses
        const [providerResponses] = await db.query(
            `SELECT
                pr.response_id,
                pr.request_item_id,
                pr.provider_id,
                p.provider_name,
                pr.response_status,
                pr.offered_quantity,
                pr.response_message,
                pr.responded_at
             FROM provider_responses pr
             JOIN request_items ri
                ON pr.request_item_id = ri.request_item_id
             JOIN providers p
                ON pr.provider_id = p.provider_id
             WHERE ri.request_id = ?
             ORDER BY pr.responded_at DESC`,
            [requestId]
        );

        // 6. Get reservations
        const [reservations] = await db.query(
            `SELECT
                rsv.reservation_id,
                pr.request_item_id,
                pr.provider_id,
                p.provider_name,
                rsv.response_id,
                rsv.reserved_quantity,
                rsv.reservation_status
             FROM reservations rsv
             JOIN provider_responses pr
                ON rsv.response_id = pr.response_id
             JOIN request_items ri
                ON pr.request_item_id = ri.request_item_id
             JOIN providers p
                ON pr.provider_id = p.provider_id
             WHERE ri.request_id = ?
             ORDER BY rsv.reservation_id DESC`,
            [requestId]
        );

        // 7. Get request history
        const [history] = await db.query(
            `SELECT
                history_id,
                request_id,
                request_item_id,
                actor_user_id,
                action_type,
                old_status,
                new_status,
                notes
             FROM request_history
             WHERE request_id = ?
             ORDER BY history_id ASC`,
            [requestId]
        );

        // 8. Return complete request snapshot
        return res.json({
            success: true,
            request: requestRows[0],
            matches,
            provider_responses: providerResponses,
            reservations,
            history
        });

    } catch (error) {
        console.error("Matching error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve emergency request details"
        });
    }
});

module.exports = router;
