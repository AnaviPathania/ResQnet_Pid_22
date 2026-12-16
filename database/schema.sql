-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: resqnet
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin_audit_logs`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_audit_logs` (
  `audit_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `actor_user_id` bigint unsigned DEFAULT NULL,
  `action_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `details` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`),
  KEY `idx_audit_actor` (`actor_user_id`),
  KEY `idx_audit_entity` (`entity_type`,`entity_id`),
  KEY `idx_audit_date` (`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `donor_profiles`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donor_profiles` (
  `donor_profile_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `blood_group` varchar(5) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `area` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT '0',
  `last_donation_date` date DEFAULT NULL,
  `consent_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`donor_profile_id`),
  UNIQUE KEY `uq_donor_user` (`user_id`),
  KEY `idx_donor_search` (`blood_group`,`city`,`is_available`),
  CONSTRAINT `fk_donor_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `email_verification_tokens`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_verification_tokens` (
  `verification_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `purpose` enum('registration','provider_application') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'registration',
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`verification_id`),
  UNIQUE KEY `uq_email_token_hash` (`token_hash`),
  KEY `idx_email_token_user` (`user_id`),
  KEY `idx_email_token_expiry` (`expires_at`),
  CONSTRAINT `fk_email_token_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `emergency_requests`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `emergency_requests` (
  `request_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `public_request_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patient_user_id` bigint unsigned DEFAULT NULL,
  `emergency_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `location_text` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `area` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `request_status` enum('pending','partially_fulfilled','fulfilled','unfulfilled','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`),
  UNIQUE KEY `public_request_code` (`public_request_code`),
  KEY `fk_emergency_patient` (`patient_user_id`),
  KEY `idx_emergency_status_date` (`request_status`,`created_at`),
  KEY `idx_emergency_location` (`city`,`area`),
  CONSTRAINT `fk_emergency_patient` FOREIGN KEY (`patient_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `guest_request_access`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guest_request_access` (
  `guest_access_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_id` bigint unsigned NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime DEFAULT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `last_accessed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guest_access_id`),
  UNIQUE KEY `uq_guest_request` (`request_id`),
  UNIQUE KEY `uq_guest_token_hash` (`token_hash`),
  CONSTRAINT `fk_guest_access_request` FOREIGN KEY (`request_id`) REFERENCES `emergency_requests` (`request_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `inventory`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory` (
  `inventory_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `provider_id` bigint unsigned NOT NULL,
  `resource_id` bigint unsigned NOT NULL,
  `blood_group` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `total_quantity` int unsigned NOT NULL DEFAULT '0',
  `available_quantity` int unsigned NOT NULL DEFAULT '0',
  `last_updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`inventory_id`),
  UNIQUE KEY `uq_provider_resource_blood` (`provider_id`,`resource_id`,`blood_group`),
  KEY `idx_inventory_resource_available` (`resource_id`,`available_quantity`),
  KEY `idx_inventory_freshness` (`last_updated_at`),
  CONSTRAINT `fk_inventory_provider` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`provider_id`),
  CONSTRAINT `fk_inventory_resource` FOREIGN KEY (`resource_id`) REFERENCES `resources` (`resource_id`),
  CONSTRAINT `chk_inventory_available` CHECK ((`available_quantity` <= `total_quantity`))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `provider_applications`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `provider_applications` (
  `application_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `applicant_user_id` bigint unsigned NOT NULL,
  `provider_id` bigint unsigned DEFAULT NULL,
  `provider_name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_type` enum('hospital','blood_bank','ambulance_service') COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `area` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `evidence_reference` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `application_status` enum('pending','approved','rejected','withdrawn') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `reviewed_by_user_id` bigint unsigned DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `decision_reason` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`application_id`),
  KEY `idx_application_user` (`applicant_user_id`),
  KEY `idx_application_status` (`application_status`,`created_at`),
  KEY `idx_application_provider` (`provider_id`),
  KEY `fk_application_reviewer` (`reviewed_by_user_id`),
  CONSTRAINT `fk_application_provider` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`provider_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_application_reviewer` FOREIGN KEY (`reviewed_by_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_application_user` FOREIGN KEY (`applicant_user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `provider_responses`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `provider_responses` (
  `response_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_item_id` bigint unsigned NOT NULL,
  `provider_id` bigint unsigned NOT NULL,
  `response_status` enum('pending','accepted','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `offered_quantity` int unsigned NOT NULL DEFAULT '0',
  `response_message` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `responded_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`response_id`),
  UNIQUE KEY `uq_item_provider` (`request_item_id`,`provider_id`),
  KEY `idx_provider_response_status` (`provider_id`,`response_status`),
  CONSTRAINT `fk_response_item` FOREIGN KEY (`request_item_id`) REFERENCES `request_items` (`request_item_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_response_provider` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`provider_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `provider_users`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `provider_users` (
  `provider_user_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `provider_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`provider_user_id`),
  UNIQUE KEY `uq_provider_user` (`provider_id`,`user_id`),
  KEY `fk_provider_users_user` (`user_id`),
  CONSTRAINT `fk_provider_users_provider` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`provider_id`),
  CONSTRAINT `fk_provider_users_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `providers`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `providers` (
  `provider_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `provider_name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_type` enum('hospital','blood_bank','ambulance_service') COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `area` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `data_source` enum('provider_dashboard','approved_api','demo_data') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'demo_data',
  `verification_status` enum('pending','verified','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`provider_id`),
  KEY `idx_provider_area_type` (`city`,`area`,`provider_type`),
  KEY `idx_provider_status` (`verification_status`,`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `request_history`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `request_history` (
  `history_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_id` bigint unsigned NOT NULL,
  `request_item_id` bigint unsigned DEFAULT NULL,
  `actor_user_id` bigint unsigned DEFAULT NULL,
  `action_type` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `new_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`history_id`),
  KEY `fk_history_item` (`request_item_id`),
  KEY `fk_history_actor` (`actor_user_id`),
  KEY `idx_history_request_date` (`request_id`,`created_at`),
  CONSTRAINT `fk_history_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_history_item` FOREIGN KEY (`request_item_id`) REFERENCES `request_items` (`request_item_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_history_request` FOREIGN KEY (`request_id`) REFERENCES `emergency_requests` (`request_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `request_items`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `request_items` (
  `request_item_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_id` bigint unsigned NOT NULL,
  `resource_id` bigint unsigned NOT NULL,
  `blood_group` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `requested_quantity` int unsigned NOT NULL,
  `fulfilled_quantity` int unsigned NOT NULL DEFAULT '0',
  `item_status` enum('pending','partially_fulfilled','fulfilled','unfulfilled','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_item_id`),
  KEY `fk_request_items_resource` (`resource_id`),
  KEY `idx_request_items_request_status` (`request_id`,`item_status`),
  CONSTRAINT `fk_request_items_request` FOREIGN KEY (`request_id`) REFERENCES `emergency_requests` (`request_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_request_items_resource` FOREIGN KEY (`resource_id`) REFERENCES `resources` (`resource_id`),
  CONSTRAINT `chk_fulfilled_quantity` CHECK ((`fulfilled_quantity` <= `requested_quantity`)),
  CONSTRAINT `chk_requested_quantity` CHECK ((`requested_quantity` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `reservation_fulfilments`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservation_fulfilments` (
  `fulfilment_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reservation_id` bigint unsigned NOT NULL,
  `fulfilled_quantity` int unsigned NOT NULL,
  `fulfilled_by_user_id` bigint unsigned DEFAULT NULL,
  `notes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fulfilled_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`fulfilment_id`),
  KEY `idx_fulfilment_reservation` (`reservation_id`),
  KEY `idx_fulfilment_actor` (`fulfilled_by_user_id`),
  CONSTRAINT `fk_fulfilment_actor` FOREIGN KEY (`fulfilled_by_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_fulfilment_reservation` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`),
  CONSTRAINT `chk_fulfilment_quantity` CHECK ((`fulfilled_quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `reservations`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `reservation_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `response_id` bigint unsigned NOT NULL,
  `reserved_quantity` int unsigned NOT NULL,
  `reservation_status` enum('confirmed','cancelled','fulfilled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'confirmed',
  `legacy_fulfilment_accounted` tinyint(1) NOT NULL DEFAULT '0',
  `confirmed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`reservation_id`),
  KEY `fk_reservation_response` (`response_id`),
  KEY `idx_reservation_status` (`reservation_status`,`confirmed_at`),
  CONSTRAINT `fk_reservation_response` FOREIGN KEY (`response_id`) REFERENCES `provider_responses` (`response_id`),
  CONSTRAINT `chk_reserved_quantity` CHECK ((`reserved_quantity` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `resources`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resources` (
  `resource_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `resource_code` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_type` enum('ambulance','icu_bed','general_bed','blood_unit','ventilator') COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit_name` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'unit',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`resource_id`),
  UNIQUE KEY `resource_code` (`resource_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('patient','provider','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'patient',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary view structure for view `vw_resqnet_emergency_resource_status`
--
/*!50001 DROP VIEW IF EXISTS `vw_resqnet_emergency_resource_status`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_resqnet_emergency_resource_status` AS SELECT 
 1 AS `request_id`,
 1 AS `public_request_code`,
 1 AS `emergency_type`,
 1 AS `area`,
 1 AS `city`,
 1 AS `request_status`,
 1 AS `request_item_id`,
 1 AS `resource_name`,
 1 AS `blood_group`,
 1 AS `requested_quantity`,
 1 AS `application_accounted_quantity`,
 1 AS `item_status`,
 1 AS `confirmed_reserved_quantity`,
 1 AS `legacy_accounted_quantity`,
 1 AS `physically_fulfilled_quantity`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vw_resqnet_emergency_resource_status`
--

/*!50001 DROP VIEW IF EXISTS `vw_resqnet_emergency_resource_status`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
SQL SECURITY INVOKER
/*!50001 VIEW `vw_resqnet_emergency_resource_status` AS select `er`.`request_id` AS `request_id`,`er`.`public_request_code` AS `public_request_code`,`er`.`emergency_type` AS `emergency_type`,`er`.`area` AS `area`,`er`.`city` AS `city`,`er`.`request_status` AS `request_status`,`ri`.`request_item_id` AS `request_item_id`,`r`.`resource_name` AS `resource_name`,`ri`.`blood_group` AS `blood_group`,`ri`.`requested_quantity` AS `requested_quantity`,`ri`.`fulfilled_quantity` AS `application_accounted_quantity`,`ri`.`item_status` AS `item_status`,coalesce(`rs`.`confirmed_reserved_quantity`,0) AS `confirmed_reserved_quantity`,coalesce(`rs`.`legacy_accounted_quantity`,0) AS `legacy_accounted_quantity`,coalesce(`pf`.`physically_fulfilled_quantity`,0) AS `physically_fulfilled_quantity` from ((((`emergency_requests` `er` join `request_items` `ri` on((`ri`.`request_id` = `er`.`request_id`))) join `resources` `r` on((`r`.`resource_id` = `ri`.`resource_id`))) left join (select `pr`.`request_item_id` AS `request_item_id`,sum((case when (`res`.`reservation_status` = 'confirmed') then `res`.`reserved_quantity` else 0 end)) AS `confirmed_reserved_quantity`,sum((case when ((`res`.`reservation_status` = 'confirmed') and (`res`.`legacy_fulfilment_accounted` = 1)) then `res`.`reserved_quantity` else 0 end)) AS `legacy_accounted_quantity` from (`provider_responses` `pr` join `reservations` `res` on((`res`.`response_id` = `pr`.`response_id`))) group by `pr`.`request_item_id`) `rs` on((`rs`.`request_item_id` = `ri`.`request_item_id`))) left join (select `pr`.`request_item_id` AS `request_item_id`,sum(`rf`.`fulfilled_quantity`) AS `physically_fulfilled_quantity` from ((`provider_responses` `pr` join `reservations` `res` on((`res`.`response_id` = `pr`.`response_id`))) join `reservation_fulfilments` `rf` on((`rf`.`reservation_id` = `res`.`reservation_id`))) group by `pr`.`request_item_id`) `pf` on((`pf`.`request_item_id` = `ri`.`request_item_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 14:54:03
