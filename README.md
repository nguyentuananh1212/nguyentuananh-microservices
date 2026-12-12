# Hệ Thống Quản Lý Bán Hàng (Microservices)

- **Sinh viên thực hiện:** Nguyễn Tuấn Anh
- **MSSV:** 2124110146
- **Repository:** https://github.com/nguyentuananh1212/nguyentuananh-microservices

---

## 1. Tổng quan & Kiến trúc hệ thống

Hệ thống Quản lý bán hàng được xây dựng theo kiến trúc **Microservices** (Spring Boot 4.2.0 + Java 21 + ReactJS Vite), mỗi service sở hữu một cơ sở dữ liệu độc lập (Database-per-Service) và giao tiếp đồng bộ qua **RestClient** kết hợp bất đồng bộ qua **RabbitMQ**.

| STT | Tên Service | Port | Cơ sở dữ liệu | Vai trò chính |
|---|---|---|---|---|
| 1 | `product-service` | `8081` | MySQL (`product_db`) | Quản lý danh mục, thương hiệu, sản phẩm, hình ảnh, tồn kho |
| 2 | `order-service` | `8082` | SQL Server (`order_db`) | Quản lý đơn hàng, đặt hàng, hủy đơn, đồng bộ trạng thái |
| 3 | `customer-service` | `8083` | MySQL (`customer_db`) | Quản lý thông tin khách hàng, hạng thành viên |
| 4 | `payment-service` | `8085` | SQL Server (`payment_db`) | Xử lý thanh toán, mã giao dịch, hoàn tiền |
| 5 | `frontend` (ReactJS) | `5173` | - | Giao diện Client (mua hàng, thanh toán, lịch sử đơn) & Admin |

### Luồng nghiệp vụ liên service chính
1. **Đặt hàng & Trừ tồn kho:** Frontend → `order-service` → gọi **RestClient** kiểm tra khách hàng (`customer-service`) và sản phẩm (`product-service`) → lưu đơn `PENDING` → phát event `order.created` lên **RabbitMQ** → `product-service` trừ tồn kho (có kiểm tra idempotency qua bảng `processed_events`).
2. **Thanh toán & Xác nhận đơn:** Frontend → `payment-service` → gọi **RestClient** xác minh đơn hàng (`order-service`) → lưu giao dịch `PAID` → phát event `payment.completed` lên **RabbitMQ** → `order-service` cập nhật đơn hàng thành `CONFIRMED`.
3. **Hủy đơn / Hoàn tiền & Hoàn tồn kho:** Khi khách hủy đơn (`PUT /api/orders/{id}/cancel`) hoặc Admin hoàn tiền (`PUT /api/payments/{id}/refund`) → phát event `order.cancelled` lên **RabbitMQ** → `product-service` hoàn lại số lượng tồn kho.
4. **Scheduled Jobs & Logging:** `@Scheduled` kiểm tra sản phẩm sắp hết hàng (`LowStockScheduler`) và đơn hàng `PENDING` (`OrderPendingScheduler`); ghi log ra `logs/<service>.log`.

---

## 2. Yêu cầu môi trường & Cài đặt

- **Java JDK 21+**, **Maven Wrapper (`mvnw.cmd`)**
- **Node.js 20+** & **npm**
- **MySQL** (port `3306`, user `root`, database `product_db` & `customer_db`)
- **SQL Server Express** (port `1433`, user `sa`, database `order_db` & `payment_db`)
- **RabbitMQ Server** (AMQP port `5672`, Management UI `http://localhost:15672`)

### Import dữ liệu mẫu SQL (tùy chọn)
Các script SQL được đặt tại thư mục `database/`:
- `database/product_db_seed.sql` (MySQL)
- `database/customer_db_seed.sql` (MySQL)
- `database/order_db_seed.sql` (SQL Server)
- `database/payment_db_seed.sql` (SQL Server)

---

## 3. Hướng dẫn chạy hệ thống

### Bước 1: Tạo file `.env` trong mỗi service Backend (nếu chưa có)
Copy `.env.example` thành `.env` và điền mật khẩu phù hợp (`MYSQL_PASSWORD` hoặc `SQLSERVER_PASSWORD`).

### Bước 2: Chạy 4 Backend Microservices (mở 4 terminal riêng)
```powershell
$env:MAVEN_OPTS="-Xms64m -Xmx256m -XX:+UseSerialGC"

# Terminal 1 - product-service (8081)
cd backend\product-service; .\mvnw.cmd spring-boot:run

# Terminal 2 - customer-service (8083)
cd backend\customer-service; .\mvnw.cmd spring-boot:run

# Terminal 3 - order-service (8082)
cd backend\order-service; .\mvnw.cmd spring-boot:run

# Terminal 4 - payment-service (8085)
cd backend\payment-service; .\mvnw.cmd spring-boot:run
```

### Bước 3: Chạy Frontend ReactJS
```powershell
cd frontend
npm install
npm run dev
```
Truy cập ứng dụng tại: **http://localhost:5173**

---

## 4. API chính & Kiểm thử Postman

Import collection tại `postman/QuanLyBanHang_Lab05.postman_collection.json` để kiểm thử đầy đủ:
- **Product Service (`8081`):** `/api/products`, `/api/products/search`, `/api/categories`, `/api/brands`
- **Customer Service (`8083`):** `/api/customers`, `/api/customers/search`
- **Order Service (`8082`):** `/api/orders`, `/api/orders/search`, `/api/orders/{id}/cancel`
- **Payment Service (`8085`):** `/api/payments`, `/api/payments/search`, `/api/payments/{id}/refund`
