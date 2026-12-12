import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";
import { customerService } from "../../services/customerService";
import { extractErrorMessage } from "../../utils/format";

export default function LoginPage() {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    String(authService.getCurrentUser().customerId || 1)
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const initialId = String(authService.getCurrentUser().customerId || 1);
    customerService
      .getAll()
      .then((data) => {
        if (!active) return;
        setCustomers(data);
        if (data.length > 0 && !data.some((c) => String(c.id) === initialId)) {
          setSelectedCustomerId(String(data[0].id));
        }
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh sách khách hàng"));
      });
    return () => {
      active = false;
    };
  }, []);

  function handleCustomerLogin(e) {
    e.preventDefault();
    const customer = customers.find((c) => String(c.id) === String(selectedCustomerId));
    const user = authService.loginAs("CUSTOMER", customer);
    setCurrentUser(user);
    setMessage(`Đã chuyển sang tài khoản khách hàng: ${user.name} (ID #${user.customerId})`);
  }

  function handleAdminLogin() {
    const user = authService.loginAs("ADMIN");
    setCurrentUser(user);
    setMessage("Đã chuyển sang quyền Quản trị viên (ADMIN).");
    navigate("/admin");
  }

  return (
    <div className="page-stack">
      <h1>Mock Authentication (Chọn vai trò)</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3>Tài khoản hiện tại</h3>
        <p>
          <strong>Vai trò:</strong>{" "}
          <span className="status-badge status-CONFIRMED">{currentUser.role}</span>
        </p>
        <p>
          <strong>Tên hiển thị:</strong> {currentUser.name}
        </p>
        <p>
          <strong>Email:</strong> {currentUser.email}
        </p>
        {currentUser.role === "CUSTOMER" && (
          <p>
            <strong>Customer ID:</strong> #{currentUser.customerId}
          </p>
        )}
      </div>

      <div className="auth-grid">
        <form onSubmit={handleCustomerLogin} className="card">
          <h3>Đăng nhập Khách hàng (Customer Service)</h3>
          <div className="form-group">
            <label>Chọn khách hàng mẫu:</label>
            <select
              className="form-input"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} - {c.fullName} ({c.tier})
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={customers.length === 0}>
            Vào vai Khách hàng
          </button>
        </form>

        <div className="card">
          <h3>Đăng nhập Quản trị (Admin)</h3>
          <p className="muted-text">
            Truy cập trang quản trị danh mục, thương hiệu, sản phẩm, khách hàng, đơn hàng và thanh toán.
          </p>
          <button type="button" className="btn btn-success" onClick={handleAdminLogin}>
            Vào trang Admin
          </button>
        </div>
      </div>
    </div>
  );
}
