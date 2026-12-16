-- ResQNet DBMS query demonstrations
-- Target database: resqnet
-- These are read-only queries unless explicitly marked otherwise.

USE resqnet;

-- 1. Selection and projection: pending emergency requests
SELECT
    public_request_code,
    emergency_type,
    area,
    request_status
FROM emergency_requests
WHERE request_status = 'pending';

-- 2. Join: provider inventory with resource catalogue
SELECT
    p.provider_name,
    r.resource_name,
    i.blood_group,
    i.total_quantity,
    i.available_quantity
FROM inventory i
JOIN providers p
    ON p.provider_id = i.provider_id
JOIN resources r
    ON r.resource_id = i.resource_id;

-- 3. Aggregate and GROUP BY: count requests by status
SELECT
    request_status,
    COUNT(*) AS total_requests
FROM emergency_requests
GROUP BY request_status;

-- 4. Nested query: providers with at least one available inventory row
SELECT
    provider_name,
    provider_type,
    area,
    city
FROM providers
WHERE provider_id IN (
    SELECT provider_id
    FROM inventory
    WHERE available_quantity > 0
);

-- 5. View: consolidated emergency resource status
SELECT *
FROM vw_resqnet_emergency_resource_status
ORDER BY request_id, request_item_id;

-- 6. Stored procedure: one request's resource status
-- CALL sp_get_emergency_resource_status('RQ-1797006616229');

-- 7. Stored function: remaining unreserved quantity for request item 4
-- SELECT fn_remaining_resource_quantity(4)
--     AS remaining_unreserved_quantity;

-- 8. Cursor-based stored procedure: pending emergency summary
-- CALL sp_pending_emergency_summary();

-- 9. Index inspection (metadata queries)
SHOW INDEX FROM emergency_requests;
SHOW INDEX FROM request_items;
SHOW INDEX FROM inventory;
SHOW INDEX FROM provider_responses;
SHOW INDEX FROM reservations;

-- 10. Read-only transaction demonstration
START TRANSACTION READ ONLY;

SELECT
    inventory_id,
    provider_id,
    resource_id,
    total_quantity,
    available_quantity
FROM inventory
ORDER BY inventory_id;

SELECT
    reservation_id,
    response_id,
    reserved_quantity,
    reservation_status
FROM reservations
ORDER BY reservation_id;

COMMIT;
