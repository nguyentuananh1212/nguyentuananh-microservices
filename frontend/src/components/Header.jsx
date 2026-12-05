import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { totalCount } = useCart();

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
            <NavLink to="/admin">Quản trị (Admin)</NavLink>
          </nav>
        </div>
        <Link to="/cart" className="cart-badge-btn">
          Giỏ hàng <span className="badge">{totalCount}</span>
        </Link>
      </div>
    </header>
  );
}
