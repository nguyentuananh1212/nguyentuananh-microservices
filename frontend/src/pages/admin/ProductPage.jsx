import { useEffect, useState } from "react";
import { brandService } from "../../services/brandService";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

const EMPTY_FORM = {
  name: "",
  price: "",
  quantity: "10",
  description: "",
  categoryId: "",
  brandId: "",
  imageUrl: "",
};

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadAll() {
    try {
      const [pData, cData, bData] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
        brandService.getAll(),
      ]);
      setProducts(pData);
      setCategories(cData);
      setBrands(bData);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải dữ liệu sản phẩm"));
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const payload = {
      name: form.name,
      price: form.price === "" ? null : Number(form.price),
      quantity: form.quantity === "" ? 0 : Number(form.quantity),
      description: form.description,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      brandId: form.brandId ? Number(form.brandId) : null,
      imageUrl: form.imageUrl,
    };
    try {
      if (editingId) {
        await productService.update(editingId, payload);
        setSuccess("Cập nhật sản phẩm thành công.");
      } else {
        await productService.create(payload);
        setSuccess("Thêm sản phẩm thành công.");
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err, "Lỗi lưu sản phẩm"));
    }
  }

  function handleEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      price: p.price ?? "",
      quantity: p.quantity ?? 0,
      description: p.description || "",
      categoryId: p.categoryId || "",
      brandId: p.brandId || "",
      imageUrl: p.imageUrl || "",
    });
    setError("");
    setSuccess("");
  }

  async function handleDelete(id) {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    setError("");
    setSuccess("");
    try {
      await productService.remove(id);
      setSuccess("Xóa sản phẩm thành công.");
      if (editingId === id) resetForm();
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa sản phẩm"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý sản phẩm</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card form-card">
        <h3>{editingId ? `Sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên sản phẩm (*)</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nhập tên sản phẩm"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Giá bán (*)</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="Ví dụ: 590000"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Số lượng tồn</label>
            <input
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Danh mục</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="form-input"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Thương hiệu</label>
            <select
              value={form.brandId}
              onChange={(e) => setForm({ ...form, brandId: e.target.value })}
              className="form-input"
            >
              <option value="">-- Chọn thương hiệu --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>URL hình ảnh</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://..."
              className="form-input"
            />
          </div>
          <div className="form-group form-span-2">
            <label>Mô tả</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả chi tiết sản phẩm"
              className="form-input"
            />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật" : "Thêm mới"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={resetForm}>
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Thương hiệu</th>
              <th>Giá</th>
              <th>Tồn</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.categoryName || "-"}</td>
                <td>{p.brandName || "-"}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.quantity ?? 0}</td>
                <td className="action-cell">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleEdit(p)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(p.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
