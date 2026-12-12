import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { brandService } from "../../services/brandService";
import { categoryService } from "../../services/categoryService";
import { customerService } from "../../services/customerService";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";
import { productService } from "../../services/productService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    categories: 0,
    brands: 0,
    products: 0,
    customers: 0,
    orders: 0,
    payments: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      categoryService.getAll(),
      brandService.getAll(),
      productService.getAll(),
      customerService.getAll(),
      orderService.getAll(),
      paymentService.getAll(),
    ])
      .then(([cats, brands, prods, customers, orders, payments]) => {
        const revenue = orders
          .filter((o) => o.status !== "CANCELLED")
          .reduce((s, o) => s + Number(o.totalAmount || 0), 0);
        setStats({
          categories: cats.length,
          brands: brands.length,
          products: prods.length,
          customers: customers.length,
          orders: orders.length,
          payments: payments.filter((p) => p.status === "PAID").length,
          revenue,
        });
        setRecentOrders(orders.slice(0, 5));
      })
      .catch((err) => setError(extractErrorMessage(err, "Không thể tải thống kê")));
  }, []);

  return (
    <div className="page-stack">
      <h1>Tổng quan quản trị (Dashboard)</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <span>Loại sản phẩm</span>
          <strong>{stats.categories}</strong>
        </div>
        <div className="stat-card">
          <span>Thương hiệu</span>
          <strong>{stats.brands}</strong>
        </div>
        <div className="stat-card">
          <span>Sản phẩm</span>
          <strong>{stats.products}</strong>
        </div>
        <div className="stat-card">
          <span>Khách hàng</span>
          <strong>{stats.customers}</strong>
        </div>
        <div className="stat-card">
          <span>Đơn hàng</span>
          <strong>{stats.orders}</strong>
        </div>
        <div className="stat-card">
          <span>GD Đã thanh toán</span>
          <strong>{stats.payments}</strong>
        </div>
        <div className="stat-card">
          <span>Doanh thu hợp lệ</span>
          <strong>{formatPrice(stats.revenue)}</strong>
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <h2>Đơn hàng gần đây</h2>
          <Link to="/admin/orders">Quản lý tất cả →</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="muted-text">Chưa có đơn hàng nào.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customerName}</td>
                  <td>{formatPrice(o.totalAmount)}</td>
                  <td>
                    <span className={`status-badge status-${o.status}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
