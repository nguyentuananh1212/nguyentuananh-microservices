-- Dữ liệu mẫu cho Product Service (MySQL - product_db)
-- Lab 03 - Trang 6

USE product_db;

INSERT INTO categories (name, description) VALUES
('Laptop', 'Máy tính xách tay văn phòng và gaming'),
('Phụ kiện', 'Chuột, bàn phím, tai nghe và phụ kiện'),
('Âm thanh', 'Tai nghe không dây và loa Bluetooth'),
('Màn hình', 'Màn hình máy tính độ phân giải cao'),
('Lưu trữ', 'Ổ cứng SSD và thiết bị lưu trữ');

INSERT INTO brands (name, description) VALUES
('Dell', 'Thương hiệu laptop và màn hình Dell'),
('Logitech', 'Thiết bị ngoại vi máy tính Logitech'),
('Sony', 'Thiết bị âm thanh Sony'),
('Samsung', 'Màn hình và ổ cứng Samsung'),
('Keychron', 'Bàn phím cơ không dây Keychron');

INSERT INTO products (name, price, quantity, description, category_id, brand_id) VALUES
('Laptop Dell Inspiron 15', 15990000.00, 15, 'Laptop văn phòng Core i5, RAM 16GB, SSD 512GB', 1, 1),
('Tai nghe Sony WH-1000XM5', 7990000.00, 25, 'Tai nghe chống ồn chủ động cao cấp', 3, 3),
('Chuột Logitech G102', 590000.00, 60, 'Chuột gaming LED RGB 8000 DPI', 2, 2),
('Bàn phím cơ Keychron K2', 1890000.00, 30, 'Bàn phím cơ Bluetooth 75% pin 4000mAh', 2, 5),
('Màn hình Samsung Odyssey 27 inch', 6490000.00, 12, 'Màn hình IPS 165Hz 2K cho làm việc và giải trí', 4, 4),
('Ổ cứng SSD Samsung 980 1TB', 2150000.00, 40, 'SSD NVMe PCIe Gen 3 tốc độ đọc 3500MB/s', 5, 4);

INSERT INTO product_images (image_url, product_id) VALUES
('https://placehold.co/400x300/e2e8f0/1e293b?text=Dell+Inspiron+15', 1),
('https://placehold.co/400x300/e2e8f0/1e293b?text=Sony+WH-1000XM5', 2),
('https://placehold.co/400x300/e2e8f0/1e293b?text=Logitech+G102', 3),
('https://placehold.co/400x300/e2e8f0/1e293b?text=Keychron+K2', 4),
('https://placehold.co/400x300/e2e8f0/1e293b?text=Samsung+27+inch', 5),
('https://placehold.co/400x300/e2e8f0/1e293b?text=Samsung+SSD+1TB', 6);
