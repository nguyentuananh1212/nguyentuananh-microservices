import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/useCart";
import { authService } from "../services/authService";

export default function Header() {
  const { totalCount } = useCart();
  const [user, setUser] = useState(() => authService.getCurrentUser());

  useEffect(() => {
    const syncUser = () => setUser(authService.getCurrentUser());
    window.addEventListener("auth-changed", syncUser);
    return () => window.removeEventListener("auth-changed", syncUser);
  }, []);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <Link to="/" className="brand-logo">
            ShopOnline
          </Link>
          <nav className="nav-links">
            <NavLink to="/" end>
              Trang chủ
            </NavLink>
            <NavLink to="/products">Sản phẩm</NavLink>
            <NavLink to="/orders">Đơn của tôi</NavLink>
            <NavLink to="/login">Tài khoản</NavLink>
            <NavLink to="/admin">Quản trị (Admin)</NavLink>
          </nav>
        </div>
        <div className="header-actions">
          <Link to="/login" className="user-pill" title="Chuyển tài khoản giả lập">
            {user.role === "ADMIN" ? "Admin" : user.name}
          </Link>
          <Link to="/cart" className="cart-badge-btn">
            Giỏ hàng <span className="badge">{totalCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
