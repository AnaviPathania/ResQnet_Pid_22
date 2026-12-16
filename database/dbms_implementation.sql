-- ResQNet DBMS implementation
-- Target database: resqnet
-- These objects were created and tested against the existing ResQNet database.
-- Run only after confirming that the live database has the required tables/columns.
-- This script does not create or alter application tables or modify application rows.

USE resqnet;

-- 1. Consolidated emergency resource status view
CREATE OR REPLACE VIEW vw_resqnet_emergency_resource_status AS
SELECT
    er.request_id,
    er.public_request_code,
    er.emergency_type,
    er.area,
    er.city,
    er.request_status,
    ri.request_item_id,
    r.resource_name,
    ri.blood_group,
    ri.requested_quantity,
    ri.fulfilled_quantity AS application_accounted_quantity,
    ri.item_status,
    COALESCE(rs.confirmed_reserved_quantity, 0)
        AS confirmed_reserved_quantity,
    COALESCE(rs.legacy_accounted_quantity, 0)
        AS legacy_accounted_quantity,
    COALESCE(pf.physically_fulfilled_quantity, 0)
        AS physically_fulfilled_quantity
FROM emergency_requests er
JOIN request_items ri
    ON ri.request_id = er.request_id
JOIN resources r
    ON r.resource_id = ri.resource_id
LEFT JOIN (
    SELECT
        pr.request_item_id,
        SUM(
            CASE
                WHEN res.reservation_status = 'confirmed'
                THEN res.reserved_quantity
                ELSE 0
            END
        ) AS confirmed_reserved_quantity,
        SUM(
            CASE
                WHEN res.reservation_status = 'confirmed'
                 AND res.legacy_fulfilment_accounted = 1
                THEN res.reserved_quantity
                ELSE 0
            END
        ) AS legacy_accounted_quantity
    FROM provider_responses pr
    JOIN reservations res
        ON res.response_id = pr.response_id
    GROUP BY pr.request_item_id
) rs
    ON rs.request_item_id = ri.request_item_id
LEFT JOIN (
    SELECT
        pr.request_item_id,
        SUM(rf.fulfilled_quantity)
            AS physically_fulfilled_quantity
    FROM provider_responses pr
    JOIN reservations res
        ON res.response_id = pr.response_id
    JOIN reservation_fulfilments rf
        ON rf.reservation_id = res.reservation_id
    GROUP BY pr.request_item_id
) pf
    ON pf.request_item_id = ri.request_item_id;

-- 2. Stored procedure: retrieve one emergency's resource status
DROP PROCEDURE IF EXISTS sp_get_emergency_resource_status;

DELIMITER //
CREATE PROCEDURE sp_get_emergency_resource_status(
    IN p_request_code VARCHAR(30)
)
BEGIN
    SELECT
        public_request_code,
        emergency_type,
        area,
        city,
        request_status,
        resource_name,
        blood_group,
        requested_quantity,
        confirmed_reserved_quantity,
        legacy_accounted_quantity,
        physically_fulfilled_quantity,
        GREATEST(
            requested_quantity - confirmed_reserved_quantity,
            0
        ) AS remaining_unreserved_quantity,
        item_status
    FROM vw_resqnet_emergency_resource_status
    WHERE public_request_code = p_request_code;
END //
DELIMITER ;

-- 3. Stored function: calculate remaining unreserved quantity
DROP FUNCTION IF EXISTS fn_remaining_resource_quantity;

DELIMITER //
CREATE FUNCTION fn_remaining_resource_quantity(
    p_request_item_id BIGINT UNSIGNED
)
RETURNS BIGINT UNSIGNED
READS SQL DATA
BEGIN
    DECLARE v_requested BIGINT UNSIGNED DEFAULT 0;
    DECLARE v_reserved BIGINT UNSIGNED DEFAULT 0;

    SELECT
        ri.requested_quantity,
        COALESCE(
            SUM(
                CASE
                    WHEN res.reservation_status = 'confirmed'
                    THEN res.reserved_quantity
                    ELSE 0
                END
            ),
            0
        )
    INTO v_requested, v_reserved
    FROM request_items ri
    LEFT JOIN provider_responses pr
        ON pr.request_item_id = ri.request_item_id
    LEFT JOIN reservations res
        ON res.response_id = pr.response_id
    WHERE ri.request_item_id = p_request_item_id
    GROUP BY ri.requested_quantity;

    RETURN GREATEST(v_requested - v_reserved, 0);
END //
DELIMITER ;

-- 4. Trigger: prevent physical fulfilment exceeding a confirmed reservation
DROP TRIGGER IF EXISTS trg_validate_reservation_fulfilment;

DELIMITER //
CREATE TRIGGER trg_validate_reservation_fulfilment
BEFORE INSERT ON reservation_fulfilments
FOR EACH ROW
BEGIN
    DECLARE v_reserved_quantity INT UNSIGNED DEFAULT 0;
    DECLARE v_existing_fulfilled INT UNSIGNED DEFAULT 0;
    DECLARE v_reservation_status VARCHAR(20);

    SELECT
        reserved_quantity,
        reservation_status
    INTO
        v_reserved_quantity,
        v_reservation_status
    FROM reservations
    WHERE reservation_id = NEW.reservation_id;

    SELECT COALESCE(SUM(fulfilled_quantity), 0)
    INTO v_existing_fulfilled
    FROM reservation_fulfilments
    WHERE reservation_id = NEW.reservation_id;

    IF v_reservation_status <> 'confirmed' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
            'Fulfilment can only be recorded for confirmed reservations';
    END IF;

    IF v_existing_fulfilled + NEW.fulfilled_quantity
       > v_reserved_quantity THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
            'Physical fulfilment cannot exceed reserved quantity';
    END IF;
END //
DELIMITER ;

-- 5. Cursor procedure: count pending emergencies and pending resource items
DROP PROCEDURE IF EXISTS sp_pending_emergency_summary;

DELIMITER //
CREATE PROCEDURE sp_pending_emergency_summary()
BEGIN
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_request_id BIGINT UNSIGNED;
    DECLARE v_pending_requests INT DEFAULT 0;
    DECLARE v_pending_items INT DEFAULT 0;
    DECLARE v_item_count INT DEFAULT 0;

    DECLARE emergency_cursor CURSOR FOR
        SELECT request_id
        FROM emergency_requests
        WHERE request_status = 'pending'
        ORDER BY created_at;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_done = 1;

    OPEN emergency_cursor;

    emergency_loop: LOOP
        FETCH emergency_cursor INTO v_request_id;

        IF v_done = 1 THEN
            LEAVE emergency_loop;
        END IF;

        SET v_pending_requests = v_pending_requests + 1;

        SELECT COUNT(*)
        INTO v_item_count
        FROM request_items
        WHERE request_id = v_request_id
          AND item_status = 'pending';

        SET v_pending_items = v_pending_items + v_item_count;
    END LOOP;

    CLOSE emergency_cursor;

    SELECT
        v_pending_requests AS total_pending_emergencies,
        v_pending_items AS total_pending_resource_items;
END //
DELIMITER ;

-- Verification calls (safe, read-only)
-- CALL sp_get_emergency_resource_status('RQ-1797006616229');
-- SELECT fn_remaining_resource_quantity(4);
-- CALL sp_pending_emergency_summary();
-- SHOW FULL TABLES WHERE Table_type = 'VIEW';
-- SHOW PROCEDURE STATUS WHERE Db = 'resqnet';
-- SHOW FUNCTION STATUS WHERE Db = 'resqnet';
-- SHOW TRIGGERS FROM resqnet;
