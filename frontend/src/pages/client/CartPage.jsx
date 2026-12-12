import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/useCart";
import { authService } from "../../services/authService";
import { customerService } from "../../services/customerService";
import { orderService } from "../../services/orderService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState(
    String(authService.getCurrentUser().customerId || 1)
  );
  const [customerName, setCustomerName] = useState(authService.getCurrentUser().name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const initialUser = authService.getCurrentUser();
    customerService
      .getAll()
      .then((data) => {
        if (!active) return;
        setCustomers(data);
        const targetId = String(initialUser.customerId || 1);
        const match = data.find((c) => String(c.id) === targetId);
        if (match) {
          setCustomerId(String(match.id));
          setCustomerName((prev) => prev || match.fullName);
        } else if (data.length > 0) {
          setCustomerId(String(data[0].id));
          setCustomerName((prev) => prev || data[0].fullName);
        }
      })
      .catch(() => {
        // Fallback giữ customerId mặc định nếu Customer Service tạm chưa sẵn sàng
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCheckout(e) {
    e.preventDefault();
    if (items.length === 0) {
      alert("Giỏ hàng đang trống!");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await orderService.create({
        customerId: Number(customerId) || 1,
        customerName: customerName.trim() || "Khách lẻ",
        items: items.map((item) => ({
          productId: item.id,
          quantity: Number(item.quantity),
        })),
      });
      clearCart();
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể đặt hàng"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <h1>Giỏ hàng của bạn</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div className="card">
          <p className="muted-text">Giỏ hàng hiện đang trống.</p>
          <Link to="/products" className="btn btn-primary">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>
                    <div className="cart-qty-controls">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>{formatPrice(item.price * item.quantity)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeItem(item.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <form onSubmit={handleCheckout} className="checkout-box">
            {customers.length > 0 && (
              <div className="form-group">
                <label>Tài khoản khách hàng:</label>
                <select
                  className="form-input"
                  value={customerId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setCustomerId(id);
                    const found = customers.find((c) => String(c.id) === id);
                    if (found) setCustomerName(found.fullName);
                  }}
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.id} - {c.fullName} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-group">
              <label>Tên người nhận:</label>
              <input
                type="text"
                placeholder="Nhập tên người nhận (mặc định: Khách lẻ)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="checkout-summary">
              <span>Tổng thanh toán:</span>
              <strong className="cart-total-price">{formatPrice(totalAmount)}</strong>
            </div>
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? "Đang tạo đơn..." : "Xác nhận đặt hàng"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
