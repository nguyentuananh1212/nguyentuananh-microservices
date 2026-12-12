import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

export default function PaymentPage() {
  const [payments, setPayments] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [orderId, setOrderId] = useState("");
  const [method, setMethod] = useState("BANK_TRANSFER");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData(targetPage = page) {
    try {
      setLoading(true);
      const [payRes, orderList] = await Promise.all([
        paymentService.search({
          status: statusFilter || undefined,
          method: methodFilter || undefined,
          page: targetPage,
          size: 8,
        }),
        orderService.getAll(),
      ]);
      setPayments(payRes.content || []);
      setTotalPages(Math.max(payRes.totalPages || 1, 1));
      setPendingOrders(orderList.filter((o) => o.status === "PENDING"));
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải dữ liệu thanh toán"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      paymentService.search({
        status: statusFilter || undefined,
        method: methodFilter || undefined,
        page,
        size: 8,
      }),
      orderService.getAll(),
    ])
      .then(([payRes, orderList]) => {
        if (!active) return;
        setPayments(payRes.content || []);
        setTotalPages(Math.max(payRes.totalPages || 1, 1));
        setPendingOrders(orderList.filter((o) => o.status === "PENDING"));
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải dữ liệu thanh toán"));
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, methodFilter]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!orderId) {
      setError("Vui lòng chọn đơn hàng cần thanh toán.");
      return;
    }
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      const created = await paymentService.create({
        orderId: Number(orderId),
        method,
        note: note.trim() || `Thanh toán đơn #${orderId}`,
      });
      setSuccess(
        `Đã ghi nhận thanh toán ${created.transactionCode} cho đơn #${created.orderId}. RabbitMQ sẽ tự động chuyển đơn sang CONFIRMED.`
      );
      setOrderId("");
      setNote("");
      setTimeout(() => loadData(0), 600);
      setPage(0);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tạo giao dịch thanh toán"));
    } finally {
      setLoading(false);
    }
  }

  async function handleRefund(id) {
    if (!window.confirm(`Hoàn tiền giao dịch #${id}? Đơn hàng sẽ được hủy và hoàn tồn kho.`)) return;
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      await paymentService.refund(id);
      setSuccess(`Đã hoàn tiền giao dịch #${id}.`);
      setTimeout(() => loadData(page), 600);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể hoàn tiền"));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa bản ghi thanh toán #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await paymentService.remove(id);
      setSuccess(`Đã xóa giao dịch #${id}.`);
      await loadData(page);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa giao dịch"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý thanh toán (Payment Service)</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleCreate} className="card">
        <h3>Ghi nhận thanh toán đơn hàng</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Đơn hàng chờ thanh toán (PENDING)</label>
            <select
              className="form-input"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            >
              <option value="">-- Chọn đơn hàng --</option>
              {pendingOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  Đơn #{o.id} - {o.customerName} ({formatPrice(o.totalAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Phương thức</label>
            <select
              className="form-input"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="BANK_TRANSFER">BANK_TRANSFER</option>
              <option value="QR">QR</option>
              <option value="CASH">CASH</option>
              <option value="CARD">CARD</option>
            </select>
          </div>
          <div className="form-group form-span-2">
            <label>Ghi chú</label>
            <input
              type="text"
              className="form-input"
              placeholder="Nội dung giao dịch..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-success" style={{ marginTop: 12 }} disabled={loading}>
          Xác nhận thanh toán
        </button>
      </form>

      <div className="card">
        <div className="page-header-row" style={{ marginBottom: 12 }}>
          <h3>Lịch sử giao dịch</h3>
          <div className="filter-bar">
            <select
              className="form-input"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="PAID">PAID</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
            <select
              className="form-input"
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Tất cả phương thức</option>
              <option value="BANK_TRANSFER">BANK_TRANSFER</option>
              <option value="QR">QR</option>
              <option value="CASH">CASH</option>
              <option value="CARD">CARD</option>
            </select>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Mã GD</th>
              <th>Đơn hàng</th>
              <th>Số tiền</th>
              <th>Phương thức</th>
              <th>Trạng thái</th>
              <th>Thời gian</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={8} className="muted-text">
                  {loading ? "Đang tải..." : "Chưa có giao dịch thanh toán nào."}
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td><strong>{p.transactionCode}</strong></td>
                  <td>#{p.orderId}</td>
                  <td>{formatPrice(p.amount)}</td>
                  <td>{p.method}</td>
                  <td>
                    <span className={`status-badge status-${p.status}`}>{p.status}</span>
                  </td>
                  <td>{p.paidAt ? new Date(p.paidAt).toLocaleString("vi-VN") : "-"}</td>
                  <td className="action-cell">
                    {p.status === "PAID" && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleRefund(p.id)}
                      >
                        Hoàn tiền
                      </button>
                    )}
                    {p.status !== "PAID" && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(p.id)}
                      >
                        Xóa
                      </button>
                    )}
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
