import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../../services/authService";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function ClientOrdersPage() {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [orders, setOrders] = useState([]);
  const [paymentsByOrder, setPaymentsByOrder] = useState({});
  const [methodMap, setMethodMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData(activeUser = user) {
    try {
      setLoading(true);
      setError("");
      const orderList = await orderService.getByCustomer(activeUser.customerId || 1);
      setOrders(orderList);

      const paymentEntries = await Promise.all(
        orderList.map(async (ord) => {
          try {
            const list = await paymentService.getByOrder(ord.id);
            return [ord.id, list];
          } catch {
            return [ord.id, []];
          }
        })
      );
      setPaymentsByOrder(Object.fromEntries(paymentEntries));
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải đơn hàng của bạn"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const customerId = user.customerId || 1;
    orderService
      .getByCustomer(customerId)
      .then(async (orderList) => {
        if (!active) return;
        setOrders(orderList);
        const paymentEntries = await Promise.all(
          orderList.map(async (ord) => {
            try {
              const list = await paymentService.getByOrder(ord.id);
              return [ord.id, list];
            } catch {
              return [ord.id, []];
            }
          })
        );
        if (active) setPaymentsByOrder(Object.fromEntries(paymentEntries));
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải đơn hàng của bạn"));
      });

    const onAuth = () => {
      setUser(authService.getCurrentUser());
    };
    window.addEventListener("auth-changed", onAuth);
    return () => {
      active = false;
      window.removeEventListener("auth-changed", onAuth);
    };
  }, [user]);

  async function handlePayOrder(orderId) {
    setError("");
    setSuccess("");
    const method = methodMap[orderId] || "BANK_TRANSFER";
    try {
      setLoading(true);
      const payment = await paymentService.create({
        orderId,
        method,
        note: `Thanh toán trực tuyến đơn #${orderId}`,
      });
      setSuccess(
        `Thanh toán thành công mã ${payment.transactionCode} (${payment.method}). Trạng thái đơn đang đồng bộ qua RabbitMQ.`
      );
      setTimeout(() => loadData(user), 600);
    } catch (err) {
      setError(extractErrorMessage(err, "Thanh toán thất bại"));
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelOrder(orderId) {
    if (!window.confirm(`Bạn chắc chắn muốn hủy đơn #${orderId}? Tồn kho sẽ được hoàn lại.`)) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      await orderService.cancel(orderId);
      setSuccess(`Đã hủy đơn hàng #${orderId} và gửi yêu cầu hoàn tồn kho.`);
      await loadData(user);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể hủy đơn hàng"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1>Đơn hàng của tôi</h1>
          <p className="muted-text">
            Khách hàng: <strong>{user.name}</strong> (Customer ID #{user.customerId || 1})
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => loadData(user)} disabled={loading}>
          Làm mới
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading && orders.length === 0 ? (
        <div className="card">Đang tải danh sách đơn hàng...</div>
      ) : orders.length === 0 ? (
        <div className="card">
          <p className="muted-text">Bạn chưa có đơn hàng nào.</p>
          <Link to="/products" className="btn btn-primary">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="page-stack">
          {orders.map((order) => {
            const orderPayments = paymentsByOrder[order.id] || [];
            const paidRecord = orderPayments.find((p) => p.status === "PAID");
            const canPay = order.status === "PENDING" && !paidRecord;
            const canCancel = order.status === "PENDING";

            return (
              <div key={order.id} className="card">
                <div className="section-head">
                  <div>
                    <strong>Đơn hàng #{order.id}</strong> —{" "}
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </div>
                  <strong className="cart-total-price">{formatPrice(order.totalAmount)}</strong>
                </div>
                <p className="muted-text">
                  Ngày đặt:{" "}
                  {order.orderDate ? new Date(order.orderDate).toLocaleString("vi-VN") : "-"}
                </p>

                {order.items?.length > 0 && (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Sản phẩm</th>
                        <th>SL</th>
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

                {paidRecord && (
                  <p className="alert alert-success" style={{ marginTop: 12 }}>
                    Đã thanh toán: {paidRecord.transactionCode} ({paidRecord.method}) —{" "}
                    {formatPrice(paidRecord.amount)}
                  </p>
                )}

                {(canPay || canCancel) && (
                  <div className="detail-actions" style={{ marginTop: 12, marginBottom: 0 }}>
                    {canPay && (
                      <>
                        <select
                          className="form-input form-input-sm"
                          style={{ maxWidth: 190 }}
                          value={methodMap[order.id] || "BANK_TRANSFER"}
                          onChange={(e) =>
                            setMethodMap({ ...methodMap, [order.id]: e.target.value })
                          }
                        >
                          <option value="BANK_TRANSFER">Chuyển khoản (BANK_TRANSFER)</option>
                          <option value="QR">QR Code</option>
                          <option value="CASH">Tiền mặt (CASH)</option>
                          <option value="CARD">Thẻ (CARD)</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          disabled={loading}
                          onClick={() => handlePayOrder(order.id)}
                        >
                          Thanh toán ngay
                        </button>
                      </>
                    )}
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={loading}
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
