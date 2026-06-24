-- =============================================================================
-- PayloadForge Database Schema
-- =============================================================================
-- SETUP INSTRUCTIONS:
-- 1. Open phpMyAdmin (http://localhost/phpmyadmin)
-- 2. Click the "SQL" tab at the top
-- 3. Paste the entire contents of this file into the SQL editor
-- 4. Click "Go" to execute the migration
-- =============================================================================

-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `payloadforge_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `payloadforge_db`;

-- -----------------------------------------------------------------------------
-- Table: generated_payloads
-- Stores saved payload suites with a unique shareable hash
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `generated_payloads` (
    `id`              INT UNSIGNED     NOT NULL AUTO_INCREMENT,
    `hash`            VARCHAR(8)       NOT NULL UNIQUE COMMENT 'Short alphanumeric hash for sharing',
    `data_type`       VARCHAR(64)      NOT NULL COMMENT 'Category e.g. strings, numbers, files',
    `payload_content` LONGTEXT         NOT NULL COMMENT 'Full JSON payload suite',
    `created_at`      TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_hash` (`hash`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_data_type` (`data_type`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Stores generated payload suites for sharing';

-- -----------------------------------------------------------------------------
-- Table: rate_limits
-- Tracks per-IP request counts to throttle automated script abuse
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `rate_limits` (
    `id`           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `ip_address`   VARCHAR(45)   NOT NULL COMMENT 'Supports IPv4 and IPv6',
    `request_time` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_ip_time` (`ip_address`, `request_time`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Rate-limiting tracker per IP address';

-- =============================================================================
-- End of schema
-- =============================================================================
