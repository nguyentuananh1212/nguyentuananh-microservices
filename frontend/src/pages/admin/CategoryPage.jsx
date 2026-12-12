import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { extractErrorMessage } from "../../utils/format";

export default function CategoryPage() {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    try {
      setItems(await categoryService.getAll());
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh mục"));
    }
  }

  useEffect(() => {
    let active = true;
    categoryService
      .getAll()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh mục"));
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await categoryService.update(editingId, { name, description });
        setSuccess("Cập nhật danh mục thành công.");
      } else {
        await categoryService.create({ name, description });
        setSuccess("Thêm danh mục thành công.");
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, "Lỗi lưu danh mục"));
    }
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description || "");
    setError("");
    setSuccess("");
  }

  async function handleDelete(id) {
    if (!window.confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    setError("");
    setSuccess("");
    try {
      await categoryService.remove(id);
      setSuccess("Xóa danh mục thành công.");
      if (editingId === id) resetForm();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa danh mục"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý loại sản phẩm</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card form-card">
        <h3>{editingId ? `Sửa danh mục #${editingId}` : "Thêm danh mục mới"}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên danh mục (*)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên danh mục"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn"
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
              <th>Tên danh mục</th>
              <th>Mô tả</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.description}</td>
                <td className="action-cell">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleEdit(item)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(item.id)}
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
