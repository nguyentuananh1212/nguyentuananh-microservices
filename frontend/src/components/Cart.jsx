import { formatPrice } from "../utils/format";

const FALLBACK_IMG = "https://placehold.co/80x80/e2e8f0/1e293b?text=SP";

export default function Cart({
  items,
  totalAmount,
  customerName,
  onCustomerNameChange,
  onUpdateQty,
  onRemove,
  onSubmitOrder,
  loading,
}) {
  return (
    <aside className="cart-panel">
      <h3 className="cart-panel-title">Giỏ hàng ({items.length})</h3>

      {items.length === 0 ? (
        <p className="muted-text">Chưa có sản phẩm nào trong giỏ.</p>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.imageUrl || FALLBACK_IMG}
                  alt={item.name}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">{formatPrice(item.price)}</div>
                  <div className="cart-qty-controls">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-delete-sm"
                  onClick={() => onRemove(item.id)}
                  title="Xóa"
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>

          <div className="cart-customer-box">
            <label>
              Tên khách hàng:
              <input
                type="text"
                placeholder="Nhập tên khách hàng (tùy chọn)"
                value={customerName}
                onChange={(e) => onCustomerNameChange(e.target.value)}
                className="form-input"
              />
            </label>
          </div>

          <div className="cart-total-row">
            <span>Tổng tiền:</span>
            <strong className="cart-total-price">{formatPrice(totalAmount)}</strong>
          </div>

          <button
            type="button"
            className="btn btn-success btn-block"
            disabled={loading}
            onClick={onSubmitOrder}
          >
            {loading ? "Đang xử lý..." : "Đặt hàng"}
          </button>
        </>
      )}
    </aside>
  );
}
