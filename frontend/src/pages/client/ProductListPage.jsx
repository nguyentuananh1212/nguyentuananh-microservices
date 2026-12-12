import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Cart from "../../components/Cart";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../context/useCart";
import { authService } from "../../services/authService";
import { brandService } from "../../services/brandService";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import { extractErrorMessage } from "../../utils/format";

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState("");
  const [userCategory, setUserCategory] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [customerName, setCustomerName] = useState(() => authService.getCurrentUser().name || "");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { items, addItem, updateQuantity, removeItem, clearCart, totalAmount } = useCart();

  const selectedCategory = userCategory !== null ? userCategory : (searchParams.get("category") || "");

  useEffect(() => {
    let active = true;
    Promise.all([categoryService.getAll(), brandService.getAll()])
      .then(([catData, brandData]) => {
        if (!active) return;
        setCategories(catData);
        setBrands(brandData);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh mục/thương hiệu"));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    productService
      .search({
        keyword: search.trim() || undefined,
        categoryId: selectedCategory || undefined,
        brandId: selectedBrand || undefined,
        page,
        size: 6,
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.content || []);
        setTotalPages(Math.max(res.totalPages || 1, 1));
        setTotalElements(res.totalElements || 0);
        setFetching(false);
      })
      .catch((err) => {
        if (active) {
          setError(extractErrorMessage(err, "Không thể tải danh sách sản phẩm"));
          setFetching(false);
        }
      });
    return () => {
      active = false;
    };
  }, [search, selectedCategory, selectedBrand, page]);

  async function handleCreateOrder() {
    if (items.length === 0) {
      alert("Vui lòng chọn sản phẩm!");
      return;
    }

    const activeUser = authService.getCurrentUser();
    const orderData = {
      customerId: activeUser.customerId || 1,
      customerName: customerName.trim() || activeUser.name || "Khách lẻ",
      items: items.map((product) => ({
        productId: product.id,
        quantity: Number(product.quantity),
      })),
    };

    try {
      setLoading(true);
      setError("");
      const result = await orderService.create(orderData);
      clearCart();
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      const msg = extractErrorMessage(err, "Không thể đặt hàng!");
      setError(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1>Danh sách sản phẩm</h1>
          <span className="muted-text">Tìm thấy {totalElements} sản phẩm</span>
        </div>
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="form-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => {
              setUserCategory(e.target.value);
              setPage(0);
            }}
            className="form-input"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={selectedBrand}
            onChange={(e) => {
              setSelectedBrand(e.target.value);
              setPage(0);
            }}
            className="form-input"
          >
            <option value="">Tất cả thương hiệu</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="shop-layout">
        <div>
          <div className="product-grid">
            {fetching ? (
              <p className="muted-text">Đang tải sản phẩm...</p>
            ) : products.length === 0 ? (
              <p className="muted-text">Không tìm thấy sản phẩm phù hợp.</p>
            ) : (
              products.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={addItem} />
              ))
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Trang trước
              </button>
              <span className="muted-text">
                Trang {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Trang sau
              </button>
            </div>
          )}
        </div>

        <Cart
          items={items}
          totalAmount={totalAmount}
          customerName={customerName}
          onCustomerNameChange={setCustomerName}
          onUpdateQty={updateQuantity}
          onRemove={removeItem}
          onSubmitOrder={handleCreateOrder}
          loading={loading}
        />
      </div>
    </div>
  );
}
