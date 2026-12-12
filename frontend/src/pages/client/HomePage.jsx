import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../context/useCart";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { extractErrorMessage } from "../../utils/format";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    Promise.all([productService.getAll(), categoryService.getAll()])
      .then(([prodData, catData]) => {
        setProducts(prodData.slice(0, 6));
        setCategories(catData);
      })
      .catch((err) => setError(extractErrorMessage(err, "Không thể tải dữ liệu trang chủ")));
  }, []);

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div>
          <h1>Hệ thống bán hàng trực tuyến ShopOnline</h1>
          <p>
            Kết nối đồng bộ giữa <strong>Product (8081)</strong>, <strong>Order (8082)</strong>,{" "}
            <strong>Customer (8083)</strong> và <strong>Payment (8085)</strong> qua RestClient &amp; RabbitMQ.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary">
              Xem danh sách sản phẩm
            </Link>
            <Link to="/admin" className="btn btn-outline-light">
              Vào trang Quản trị
            </Link>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section>
        <div className="section-head">
          <h2>Danh mục sản phẩm</h2>
          <Link to="/products">Xem tất cả →</Link>
        </div>
        <div className="chip-row">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/products?category=${cat.id}`} className="category-chip">
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Sản phẩm nổi bật</h2>
          <Link to="/products">Mua sắm ngay →</Link>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addItem} />
          ))}
        </div>
      </section>
    </div>
  );
}
