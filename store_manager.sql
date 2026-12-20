-- Tasks 14, 15 and 16
-- Run this file in phpMyAdmin (SQL tab) as root, after the API has started once
-- so the retail_store database and its tables exist.

-- Task 14: create the user and grant SELECT, INSERT and UPDATE on all tables
CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'ChangeMe_123!';
GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost';

-- Task 15: revoke the UPDATE permission
REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost';

-- Task 16: grant DELETE only on the Sales table
GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost';
