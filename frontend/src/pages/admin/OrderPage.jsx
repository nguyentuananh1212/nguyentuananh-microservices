import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { extractErrorMessage, formatPrice } from "../../utils/format";

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadOrders() {
    try {
      const data = await orderService.getAll();
      setOrders(data);
      if (selectedOrder) {
        const refreshed = data.find((o) => o.id === selectedOrder.id) || null;
        setSelectedOrder(refreshed);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách đơn hàng"));
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setError("");
    setSuccess("");
    try {
      await orderService.update(orderId, { status: newStatus });
      setSuccess(`Đã cập nhật đơn #${orderId} sang trạng thái ${newStatus}.`);
      await loadOrders();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể cập nhật trạng thái"));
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
      await loadOrders();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa đơn hàng"));
    }
  }

  return (
    <div className="page-stack">
      <h1>Quản lý đơn hàng</h1>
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
            {orders.map((order) => (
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
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(order.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
            <strong>Khách hàng:</strong> {selectedOrder.customerName} |{" "}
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
