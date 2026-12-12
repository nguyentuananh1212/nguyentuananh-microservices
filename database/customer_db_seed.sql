-- Database mẫu cho customer-service (MySQL - Port 3306)
CREATE DATABASE IF NOT EXISTS customer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE customer_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    address VARCHAR(255) NOT NULL,
    tier VARCHAR(30) NOT NULL DEFAULT 'STANDARD',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO customers (full_name, email, phone, address, tier)
SELECT * FROM (
    SELECT 'Nguyễn Tuấn Anh', 'tuananh.nguyen@example.com', '0901234567', 'Quận 1, TP. Hồ Chí Minh', 'VIP' UNION ALL
    SELECT 'Trần Minh Khôi', 'minhkhoi.tran@example.com', '0912345678', 'Quận 3, TP. Hồ Chí Minh', 'STANDARD' UNION ALL
    SELECT 'Lê Thị Thu Hà', 'thuha.le@example.com', '0923456789', 'Thành phố Thủ Đức, TP. HCM', 'VIP' UNION ALL
    SELECT 'Phạm Hoàng Nam', 'hoangnam.pham@example.com', '0934567890', 'Quận Hải Châu, Đà Nẵng', 'STANDARD' UNION ALL
    SELECT 'Võ Ngọc Bảo Trâm', 'baotram.vo@example.com', '0945678901', 'Quận Cầu Giấy, Hà Nội', 'STANDARD'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM customers LIMIT 1);
