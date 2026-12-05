import { Link, useLocation } from "react-router-dom";
import { formatPrice } from "../../utils/format";

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="page-stack">
      <div className="card success-card">
        <div className="success-badge">Đặt hàng thành công</div>
        <h1>Cảm ơn bạn đã mua hàng!</h1>
        {order ? (
          <div className="order-summary-box">
            <p>
              <strong>Mã đơn hàng:</strong> #{order.id}
            </p>
            <p>
              <strong>Khách hàng:</strong> {order.customerName}
            </p>
            <p>
              <strong>Trạng thái:</strong> {order.status}
            </p>
            <p>
              <strong>Tổng tiền (tính từ Product Service):</strong>{" "}
              <span className="cart-total-price">{formatPrice(order.totalAmount)}</span>
            </p>

            {order.items?.length > 0 && (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Số lượng</th>
                    <th>Đơn giá</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.price)}</td>
                      <td>{formatPrice(Number(item.price) * Number(item.quantity))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <p className="muted-text">Đơn hàng của bạn đã được ghi nhận vào hệ thống.</p>
        )}

        <div className="hero-actions">
          <Link to="/products" className="btn btn-primary">
            Tiếp tục mua hàng
          </Link>
          <Link to="/admin/orders" className="btn btn-outline">
            Xem trong Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
