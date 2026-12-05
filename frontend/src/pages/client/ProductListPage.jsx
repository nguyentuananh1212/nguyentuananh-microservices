import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Cart from "../../components/Cart";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../context/CartContext";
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
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { items, addItem, updateQuantity, removeItem, clearCart, totalAmount } = useCart();

  useEffect(() => {
    const catParam = searchParams.get("category") || "";
    setSelectedCategory(catParam);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      productService.getAll(),
      categoryService.getAll(),
      brandService.getAll(),
    ])
      .then(([prodData, catData, brandData]) => {
        setProducts(prodData);
        setCategories(catData);
        setBrands(brandData);
      })
      .catch((err) => setError(extractErrorMessage(err, "Không thể tải danh sách sản phẩm")));
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchCat =
        !selectedCategory || String(p.categoryId) === String(selectedCategory);
      const matchBrand =
        !selectedBrand || String(p.brandId) === String(selectedBrand);
      return matchSearch && matchCat && matchBrand;
    });
  }, [products, search, selectedCategory, selectedBrand]);

  async function handleCreateOrder() {
    if (items.length === 0) {
      alert("Vui lòng chọn sản phẩm!");
      return;
    }

    const orderData = {
      customerId: 101,
      customerName: customerName.trim() || "Khách lẻ",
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
        <h1>Danh sách sản phẩm</h1>
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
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
            onChange={(e) => setSelectedBrand(e.target.value)}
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
        <div className="product-grid">
          {filteredProducts.length === 0 ? (
            <p className="muted-text">Không tìm thấy sản phẩm phù hợp.</p>
          ) : (
            filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addItem} />
            ))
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
