-- Database cho order-service (SQL Server - Port 1433)
IF DB_ID('order_db') IS NULL
BEGIN
    CREATE DATABASE order_db;
END
GO

USE order_db;
GO

IF OBJECT_ID('dbo.orders', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.orders (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        customer_id BIGINT NOT NULL,
        customer_name NVARCHAR(255) NULL,
        order_date DATETIME2 NULL,
        total_amount DECIMAL(12,2) NULL,
        status VARCHAR(50) NOT NULL
    );
END
GO

IF OBJECT_ID('dbo.order_items', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.order_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL FOREIGN KEY REFERENCES dbo.orders(id) ON DELETE CASCADE,
        product_id BIGINT NOT NULL,
        product_name NVARCHAR(255) NULL,
        quantity INT NOT NULL,
        price DECIMAL(12,2) NOT NULL
    );
END
GO
