CREATE DATABASE IF NOT EXISTS resqnet
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE resqnet;

-- 1. Application users. Passwords will be stored as secure hashes by the backend.
CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('patient', 'provider', 'admin') NOT NULL DEFAULT 'patient',
    phone VARCHAR(20),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Providers participating in the network.
CREATE TABLE IF NOT EXISTS providers (
    provider_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    provider_name VARCHAR(160) NOT NULL,
    provider_type ENUM('hospital', 'blood_bank', 'ambulance_service') NOT NULL,
    address VARCHAR(255) NOT NULL,
    area VARCHAR(120) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    contact_phone VARCHAR(20),
    data_source ENUM('provider_dashboard', 'approved_api', 'demo_data') NOT NULL DEFAULT 'demo_data',
    verification_status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_provider_area_type (city, area, provider_type),
    INDEX idx_provider_status (verification_status, is_active)
) ENGINE=InnoDB;

-- 3. Links provider login accounts to provider records.
CREATE TABLE IF NOT EXISTS provider_users (
    provider_user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    provider_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    UNIQUE KEY uq_provider_user (provider_id, user_id),
    CONSTRAINT fk_provider_users_provider
        FOREIGN KEY (provider_id) REFERENCES providers(provider_id),
    CONSTRAINT fk_provider_users_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

-- 4. Standard resource catalogue.
CREATE TABLE IF NOT EXISTS resources (
    resource_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    resource_code VARCHAR(40) NOT NULL UNIQUE,
    resource_name VARCHAR(120) NOT NULL,
    resource_type ENUM('ambulance', 'icu_bed', 'general_bed', 'blood_unit', 'ventilator') NOT NULL,
    unit_name VARCHAR(40) NOT NULL DEFAULT 'unit',
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- 5. Provider-managed inventory. Available quantity is never negative.
CREATE TABLE IF NOT EXISTS inventory (
    inventory_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    provider_id BIGINT UNSIGNED NOT NULL,
    resource_id BIGINT UNSIGNED NOT NULL,
    blood_group VARCHAR(5),
    total_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    available_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    last_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_provider_resource_blood (provider_id, resource_id, blood_group),
    CONSTRAINT fk_inventory_provider
        FOREIGN KEY (provider_id) REFERENCES providers(provider_id),
    CONSTRAINT fk_inventory_resource
        FOREIGN KEY (resource_id) REFERENCES resources(resource_id),
    CONSTRAINT chk_inventory_available
        CHECK (available_quantity <= total_quantity),
    INDEX idx_inventory_resource_available (resource_id, available_quantity),
    INDEX idx_inventory_freshness (last_updated_at)
) ENGINE=InnoDB;

-- 6. One parent record for each patient emergency.
CREATE TABLE IF NOT EXISTS emergency_requests (
    request_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    public_request_code VARCHAR(30) NOT NULL UNIQUE,
    patient_user_id BIGINT UNSIGNED NULL,
    emergency_type VARCHAR(80) NOT NULL,
    description TEXT,
    location_text VARCHAR(255) NOT NULL,
    area VARCHAR(120) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    request_status ENUM(
        'pending', 'partially_fulfilled', 'fulfilled',
        'unfulfilled', 'cancelled'
    ) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_emergency_patient
        FOREIGN KEY (patient_user_id) REFERENCES users(user_id)
        ON DELETE SET NULL,
    INDEX idx_emergency_status_date (request_status, created_at),
    INDEX idx_emergency_location (city, area)
) ENGINE=InnoDB;

-- 7. Individual needs inside a parent emergency request.
CREATE TABLE IF NOT EXISTS request_items (
    request_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT UNSIGNED NOT NULL,
    resource_id BIGINT UNSIGNED NOT NULL,
    blood_group VARCHAR(5),
    requested_quantity INT UNSIGNED NOT NULL,
    fulfilled_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    item_status ENUM(
        'pending', 'partially_fulfilled', 'fulfilled', 'unfulfilled', 'cancelled'
    ) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_request_items_request
        FOREIGN KEY (request_id) REFERENCES emergency_requests(request_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_request_items_resource
        FOREIGN KEY (resource_id) REFERENCES resources(resource_id),
    CONSTRAINT chk_requested_quantity CHECK (requested_quantity > 0),
    CONSTRAINT chk_fulfilled_quantity CHECK (fulfilled_quantity <= requested_quantity),
    INDEX idx_request_items_request_status (request_id, item_status)
) ENGINE=InnoDB;

-- 8. A provider can independently accept or reject a resource item.
CREATE TABLE IF NOT EXISTS provider_responses (
    response_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_item_id BIGINT UNSIGNED NOT NULL,
    provider_id BIGINT UNSIGNED NOT NULL,
    response_status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
    offered_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    response_message VARCHAR(500),
    responded_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_item_provider (request_item_id, provider_id),
    CONSTRAINT fk_response_item
        FOREIGN KEY (request_item_id) REFERENCES request_items(request_item_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_response_provider
        FOREIGN KEY (provider_id) REFERENCES providers(provider_id),
    INDEX idx_provider_response_status (provider_id, response_status)
) ENGINE=InnoDB;

-- 9. A reservation is created only after explicit provider confirmation.
CREATE TABLE IF NOT EXISTS reservations (
    reservation_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    response_id BIGINT UNSIGNED NOT NULL,
    reserved_quantity INT UNSIGNED NOT NULL,
    reservation_status ENUM('confirmed', 'cancelled', 'fulfilled') NOT NULL DEFAULT 'confirmed',
    confirmed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reservation_response
        FOREIGN KEY (response_id) REFERENCES provider_responses(response_id),
    CONSTRAINT chk_reserved_quantity CHECK (reserved_quantity > 0),
    INDEX idx_reservation_status (reservation_status, confirmed_at)
) ENGINE=InnoDB;

-- 10. Audit trail for important request and provider actions.
CREATE TABLE IF NOT EXISTS request_history (
    history_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT UNSIGNED NOT NULL,
    request_item_id BIGINT UNSIGNED NULL,
    actor_user_id BIGINT UNSIGNED NULL,
    action_type VARCHAR(60) NOT NULL,
    old_status VARCHAR(40),
    new_status VARCHAR(40),
    notes VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_request
        FOREIGN KEY (request_id) REFERENCES emergency_requests(request_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_history_item
        FOREIGN KEY (request_item_id) REFERENCES request_items(request_item_id)
        ON DELETE SET NULL,
    CONSTRAINT fk_history_actor
        FOREIGN KEY (actor_user_id) REFERENCES users(user_id)
        ON DELETE SET NULL,
    INDEX idx_history_request_date (request_id, created_at)
) ENGINE=InnoDB;

-- Seed catalogue entries. These are resource types, not claims of live availability.
INSERT IGNORE INTO resources (resource_code, resource_name, resource_type, unit_name) VALUES
('AMBULANCE', 'Ambulance', 'ambulance', 'vehicle'),
('ICU_BED', 'ICU Bed', 'icu_bed', 'bed'),
('GENERAL_BED', 'General Bed', 'general_bed', 'bed'),
('BLOOD_UNIT', 'Blood Unit', 'blood_unit', 'unit'),
('VENTILATOR', 'Ventilator', 'ventilator', 'unit');

-- Clearly labelled demonstration providers and inventory for local testing.
INSERT INTO providers
(provider_name, provider_type, address, area, city, contact_phone, data_source, verification_status)
SELECT 'Demo City Care Hospital', 'hospital', 'Demo address, Model Town', 'Model Town', 'Ludhiana',
       '0000000000', 'demo_data', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM providers WHERE provider_name = 'Demo City Care Hospital'
);

INSERT INTO providers
(provider_name, provider_type, address, area, city, contact_phone, data_source, verification_status)
SELECT 'Demo Hope Blood Bank', 'blood_bank', 'Demo address, Civil Lines', 'Civil Lines', 'Ludhiana',
       '0000000000', 'demo_data', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM providers WHERE provider_name = 'Demo Hope Blood Bank'
);

INSERT INTO providers
(provider_name, provider_type, address, area, city, contact_phone, data_source, verification_status)
SELECT 'Demo Ambulance Service', 'ambulance_service', 'Demo address, Model Town', 'Model Town', 'Ludhiana',
       '0000000000', 'demo_data', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM providers WHERE provider_name = 'Demo Ambulance Service'
);

-- Seed example inventory only when the matching provider/resource row is absent.
INSERT INTO inventory (provider_id, resource_id, blood_group, total_quantity, available_quantity)
SELECT p.provider_id, r.resource_id, NULL, 5, 3
FROM providers p JOIN resources r ON r.resource_code = 'ICU_BED'
WHERE p.provider_name = 'Demo City Care Hospital'
  AND NOT EXISTS (
      SELECT 1 FROM inventory i
      WHERE i.provider_id = p.provider_id AND i.resource_id = r.resource_id
        AND i.blood_group IS NULL
  );

INSERT INTO inventory (provider_id, resource_id, blood_group, total_quantity, available_quantity)
SELECT p.provider_id, r.resource_id, 'O-', 8, 5
FROM providers p JOIN resources r ON r.resource_code = 'BLOOD_UNIT'
WHERE p.provider_name = 'Demo Hope Blood Bank'
  AND NOT EXISTS (
      SELECT 1 FROM inventory i
      WHERE i.provider_id = p.provider_id AND i.resource_id = r.resource_id
        AND i.blood_group = 'O-'
  );

INSERT INTO inventory (provider_id, resource_id, blood_group, total_quantity, available_quantity)
SELECT p.provider_id, r.resource_id, NULL, 4, 2
FROM providers p JOIN resources r ON r.resource_code = 'AMBULANCE'
WHERE p.provider_name = 'Demo Ambulance Service'
  AND NOT EXISTS (
      SELECT 1 FROM inventory i
      WHERE i.provider_id = p.provider_id AND i.resource_id = r.resource_id
        AND i.blood_group IS NULL
  );

-- Quick verification: these queries should return 10 tables, 5 resources,
-- 3 demo providers, and 3 demo inventory rows.
SHOW TABLES;
SELECT * FROM resources ORDER BY resource_id;
SELECT provider_id, provider_name, provider_type, data_source, verification_status
FROM providers ORDER BY provider_id;
SELECT p.provider_name, r.resource_name, i.blood_group,
       i.total_quantity, i.available_quantity, i.last_updated_at
FROM inventory i
JOIN providers p ON p.provider_id = i.provider_id
JOIN resources r ON r.resource_id = i.resource_id
ORDER BY p.provider_name, r.resource_name;
