import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";

const FALLBACK_IMG = "https://placehold.co/400x300/e2e8f0/1e293b?text=Product";

export default function ProductCard({ product, onAdd }) {
  const [qty, setQty] = useState(1);

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-thumb-wrap">
        <img
          src={product.imageUrl || FALLBACK_IMG}
          alt={product.name}
          className="product-thumb"
        />
      </Link>
      <div className="product-body">
        <div className="product-meta">
          {product.categoryName && <span className="tag">{product.categoryName}</span>}
          {product.brandName && <span className="tag tag-muted">{product.brandName}</span>}
        </div>
        <Link to={`/products/${product.id}`} className="product-title">
          {product.name}
        </Link>
        <div className="product-price">{formatPrice(product.price)}</div>
        <div className="product-stock">Còn lại: {product.quantity ?? 0}</div>
        <div className="product-actions">
          <label className="qty-label">
            SL:
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="qty-input"
            />
          </label>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAdd(product, qty)}
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}
