import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { brandService } from "../../services/brandService";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    categories: 0,
    brands: 0,
    products: 0,
    orders: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      categoryService.getAll(),
      brandService.getAll(),
      productService.getAll(),
      orderService.getAll(),
    ])
      .then(([cats, brands, prods, orders]) => {
        const revenue = orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
        setStats({
          categories: cats.length,
          brands: brands.length,
          products: prods.length,
          orders: orders.length,
          revenue,
        });
        setRecentOrders(orders.slice(-5).reverse());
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
          <span>Đơn hàng</span>
          <strong>{stats.orders}</strong>
        </div>
        <div className="stat-card">
          <span>Tổng doanh thu</span>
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
