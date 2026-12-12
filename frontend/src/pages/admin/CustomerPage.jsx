import { useEffect, useState } from "react";
import { customerService } from "../../services/customerService";
import { extractErrorMessage } from "../../utils/format";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  tier: "STANDARD",
};

export default function CustomerPage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [tierFilter, setTierFilter] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadCustomers(targetPage = page) {
    try {
      setLoading(true);
      const res = await customerService.search({
        keyword: keyword.trim() || undefined,
        tier: tierFilter || undefined,
        page: targetPage,
        size: 8,
      });
      setCustomers(res.content || []);
      setTotalPages(Math.max(res.totalPages || 1, 1));
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách khách hàng"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    customerService
      .search({
        keyword: keyword.trim() || undefined,
        tier: tierFilter || undefined,
        page,
        size: 8,
      })
      .then((res) => {
        if (!active) return;
        setCustomers(res.content || []);
        setTotalPages(Math.max(res.totalPages || 1, 1));
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh sách khách hàng"));
      });
    return () => {
      active = false;
    };
  }, [page, keyword, tierFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên, email, số điện thoại và địa chỉ.");
      return;
    }

    try {
      setLoading(true);
      if (editingId) {
        await customerService.update(editingId, form);
        setSuccess(`Đã cập nhật khách hàng #${editingId}.`);
      } else {
        await customerService.create(form);
        setSuccess("Đã thêm khách hàng mới.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadCustomers(0);
      setPage(0);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể lưu khách hàng"));
    } finally {
      setLoading(false);
    }
  }

  function startEdit(c) {
    setEditingId(c.id);
    setForm({
      fullName: c.fullName || "",
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
      tier: c.tier || "STANDARD",
    });
    setError("");
    setSuccess("");
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa khách hàng #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await customerService.remove(id);
      setSuccess(`Đã xóa khách hàng #${id}.`);
      await loadCustomers(page);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa khách hàng"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý khách hàng (Customer Service)</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card">
        <h3>{editingId ? `Cập nhật khách hàng #${editingId}` : "Thêm khách hàng mới"}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Họ tên *</label>
            <input
              type="text"
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Số điện thoại *</label>
            <input
              type="text"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Hạng thành viên</label>
            <select
              className="form-input"
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value })}
            >
              <option value="STANDARD">STANDARD</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div className="form-group form-span-2">
            <label>Địa chỉ *</label>
            <input
              type="text"
              className="form-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="hero-actions" style={{ marginTop: 12 }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {editingId ? "Cập nhật" : "Thêm khách hàng"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      <div className="card">
        <div className="page-header-row" style={{ marginBottom: 12 }}>
          <h3>Danh sách khách hàng</h3>
          <div className="filter-bar">
            <input
              type="text"
              className="form-input"
              placeholder="Tìm theo tên, email, SĐT..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
            <select
              className="form-input"
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Tất cả hạng</option>
              <option value="STANDARD">STANDARD</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Điện thoại</th>
              <th>Địa chỉ</th>
              <th>Hạng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="muted-text">
                  {loading ? "Đang tải..." : "Không có dữ liệu khách hàng."}
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td>#{c.id}</td>
                  <td>{c.fullName}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.address}</td>
                  <td>
                    <span className={`status-badge ${c.tier === "VIP" ? "status-COMPLETED" : "status-CONFIRMED"}`}>
                      {c.tier}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => startEdit(c)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(c.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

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
    </div>
  );
}
