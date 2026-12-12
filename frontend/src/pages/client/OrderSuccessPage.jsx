import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { paymentService } from "../../services/paymentService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  const [method, setMethod] = useState("BANK_TRANSFER");
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePayment(e) {
    e.preventDefault();
    if (!order?.id) return;
    try {
      setLoading(true);
      setError("");
      const created = await paymentService.create({
        orderId: order.id,
        method,
        note: note.trim() || `Thanh toán đơn hàng #${order.id}`,
      });
      setPayment(created);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể thực hiện thanh toán"));
    } finally {
      setLoading(false);
    }
  }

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
              <strong>Khách hàng:</strong> {order.customerName} (ID #{order.customerId})
            </p>
            <p>
              <strong>Trạng thái:</strong>{" "}
              <span className={`status-badge status-${payment ? "CONFIRMED" : order.status}`}>
                {payment ? "CONFIRMED (Đã thanh toán)" : order.status}
              </span>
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

            {error && <div className="alert alert-error" style={{ marginTop: 14 }}>{error}</div>}

            {payment ? (
              <div className="alert alert-success" style={{ marginTop: 14 }}>
                Thanh toán thành công! Mã giao dịch: <strong>{payment.transactionCode}</strong> (
                {payment.method}) — Số tiền: <strong>{formatPrice(payment.amount)}</strong>
              </div>
            ) : (
              order.status === "PENDING" && (
                <form onSubmit={handlePayment} className="payment-box">
                  <h3>Thanh toán ngay (Payment Service)</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Phương thức thanh toán</label>
                      <select
                        className="form-input"
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                      >
                        <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                        <option value="QR">Quét mã QR</option>
                        <option value="CASH">Tiền mặt (COD)</option>
                        <option value="CARD">Thẻ ngân hàng</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Ghi chú giao dịch</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Nội dung thanh toán..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? "Đang xử lý thanh toán..." : "Thanh toán đơn hàng"}
                  </button>
                </form>
              )
            )}
          </div>
        ) : (
          <p className="muted-text">Đơn hàng của bạn đã được ghi nhận vào hệ thống.</p>
        )}

        <div className="hero-actions">
          <Link to="/orders" className="btn btn-primary">
            Xem đơn của tôi
          </Link>
          <Link to="/products" className="btn btn-outline">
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
