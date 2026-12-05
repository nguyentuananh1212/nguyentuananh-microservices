import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { productImageService } from "../../services/productImageService";
import { productService } from "../../services/productService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

const FALLBACK_IMG = "https://placehold.co/500x380/e2e8f0/1e293b?text=Product";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [activeImg, setActiveImg] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [addedMsg, setAddedMsg] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    Promise.all([
      productService.getById(id),
      productImageService.getByProductId(id).catch(() => []),
    ])
      .then(([prodData, imgData]) => {
        setProduct(prodData);
        setImages(imgData);
        setActiveImg(imgData[0]?.imageUrl || prodData.imageUrl || FALLBACK_IMG);
      })
      .catch((err) => setError(extractErrorMessage(err, "Không tìm thấy sản phẩm")));
  }, [id]);

  if (error) {
    return (
      <div className="page-stack">
        <div className="alert alert-error">{error}</div>
        <Link to="/products" className="btn btn-outline">
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (!product) {
    return <p>Đang tải thông tin sản phẩm...</p>;
  }

  function handleAdd() {
    addItem(product, qty);
    setAddedMsg(`Đã thêm ${qty} "${product.name}" vào giỏ hàng.`);
  }

  return (
    <div className="page-stack">
      <Link to="/products" className="back-link">
        ← Quay lại danh sách sản phẩm
      </Link>

      <div className="detail-card">
        <div>
          <img
            src={activeImg || product.imageUrl || FALLBACK_IMG}
            alt={product.name}
            className="detail-img"
          />
          {images.length > 1 && (
            <div className="thumb-strip">
              {images.map((img) => (
                <img
                  key={img.id}
                  src={img.imageUrl}
                  alt={product.name}
                  className={`thumb-mini ${activeImg === img.imageUrl ? "thumb-active" : ""}`}
                  onClick={() => setActiveImg(img.imageUrl)}
                />
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <div className="product-meta">
            {product.categoryName && <span className="tag">{product.categoryName}</span>}
            {product.brandName && <span className="tag tag-muted">{product.brandName}</span>}
          </div>
          <h1>{product.name}</h1>
          <div className="detail-price">{formatPrice(product.price)}</div>
          <p className="detail-desc">
            {product.description || "Chưa có mô tả chi tiết cho sản phẩm này."}
          </p>
          <p>
            <strong>Tồn kho:</strong> {product.quantity ?? 0} sản phẩm
          </p>

          <div className="detail-actions">
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="qty-input"
            />
            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              Thêm vào giỏ hàng
            </button>
            <Link to="/cart" className="btn btn-success">
              Đi tới giỏ hàng
            </Link>
          </div>

          {addedMsg && <div className="alert alert-success">{addedMsg}</div>}
        </div>
      </div>
    </div>
  );
}
