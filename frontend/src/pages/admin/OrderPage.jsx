import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadOrders(targetPage = page) {
    try {
      setLoading(true);
      const res = await orderService.search({
        keyword: keyword.trim() || undefined,
        status: statusFilter || undefined,
        page: targetPage,
        size: 8,
      });
      const list = res.content || [];
      setOrders(list);
      setTotalPages(Math.max(res.totalPages || 1, 1));
      if (selectedOrder) {
        const refreshed = list.find((o) => o.id === selectedOrder.id) || null;
        setSelectedOrder(refreshed);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách đơn hàng"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    orderService
      .search({
        keyword: keyword.trim() || undefined,
        status: statusFilter || undefined,
        page,
        size: 8,
      })
      .then((res) => {
        if (!active) return;
        const list = res.content || [];
        setOrders(list);
        setTotalPages(Math.max(res.totalPages || 1, 1));
        setSelectedOrder((prev) => (prev ? list.find((o) => o.id === prev.id) || null : null));
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh sách đơn hàng"));
      });
    return () => {
      active = false;
    };
  }, [page, keyword, statusFilter]);

  async function handleStatusChange(orderId, newStatus) {
    setError("");
    setSuccess("");
    try {
      await orderService.update(orderId, { status: newStatus });
      setSuccess(`Đã cập nhật đơn #${orderId} sang trạng thái ${newStatus}.`);
      await loadOrders(page);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể cập nhật trạng thái"));
    }
  }

  async function handleCancel(orderId) {
    if (!window.confirm(`Hủy đơn hàng #${orderId} và hoàn tồn kho?`)) return;
    setError("");
    setSuccess("");
    try {
      await orderService.cancel(orderId);
      setSuccess(`Đã hủy đơn #${orderId} và gửi sự kiện hoàn tồn kho qua RabbitMQ.`);
      await loadOrders(page);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể hủy đơn hàng"));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa đơn hàng #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await orderService.remove(id);
      setSuccess(`Đã xóa đơn hàng #${id}.`);
      if (selectedOrder?.id === id) setSelectedOrder(null);
      await loadOrders(page);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa đơn hàng"));
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1>Quản lý đơn hàng</h1>
        <div className="filter-bar">
          <input
            type="text"
            className="form-input"
            placeholder="Tìm theo tên khách hàng..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Ngày tạo</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted-text">
                  {loading ? "Đang tải..." : "Không có đơn hàng phù hợp."}
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customerName}</td>
                  <td>
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleString("vi-VN")
                      : "-"}
                  </td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td>
                    <select
                      value={order.status}
                      disabled={order.status === "COMPLETED"}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="form-input form-input-sm"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="action-cell">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Chi tiết
                    </button>
                    {order.status !== "CANCELLED" && order.status !== "COMPLETED" && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleCancel(order.id)}
                      >
                        Hủy
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={order.status === "COMPLETED"}
                      onClick={() => handleDelete(order.id)}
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

      {selectedOrder && (
        <div className="card">
          <div className="section-head">
            <h3>Chi tiết đơn hàng #{selectedOrder.id}</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setSelectedOrder(null)}
            >
              Đóng
            </button>
          </div>
          <p>
            <strong>Khách hàng:</strong> {selectedOrder.customerName} (ID #{selectedOrder.customerId}) |{" "}
            <strong>Trạng thái:</strong> {selectedOrder.status} |{" "}
            <strong>Tổng tiền:</strong> {formatPrice(selectedOrder.totalAmount)}
          </p>
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã SP</th>
                <th>Tên sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {(selectedOrder.items || []).map((item) => (
                <tr key={item.id}>
                  <td>#{item.productId}</td>
                  <td>{item.productName}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(Number(item.price) * Number(item.quantity))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
