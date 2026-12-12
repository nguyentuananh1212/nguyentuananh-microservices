import { useEffect, useState } from "react";
import { brandService } from "../../services/brandService";
import { extractErrorMessage } from "../../utils/format";

export default function BrandPage() {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    try {
      setItems(await brandService.getAll());
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải thương hiệu"));
    }
  }

  useEffect(() => {
    let active = true;
    brandService
      .getAll()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải thương hiệu"));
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
        await brandService.update(editingId, { name, description });
        setSuccess("Cập nhật thương hiệu thành công.");
      } else {
        await brandService.create({ name, description });
        setSuccess("Thêm thương hiệu thành công.");
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, "Lỗi lưu thương hiệu"));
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
    if (!window.confirm("Bạn có chắc muốn xóa thương hiệu này?")) return;
    setError("");
    setSuccess("");
    try {
      await brandService.remove(id);
      setSuccess("Xóa thương hiệu thành công.");
      if (editingId === id) resetForm();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa thương hiệu"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý thương hiệu</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card form-card">
        <h3>{editingId ? `Sửa thương hiệu #${editingId}` : "Thêm thương hiệu mới"}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên thương hiệu (*)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên thương hiệu"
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
              <th>Tên thương hiệu</th>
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
