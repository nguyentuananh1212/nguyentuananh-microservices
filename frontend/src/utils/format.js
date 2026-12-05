export function formatPrice(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " đ";
}

export function extractErrorMessage(error, fallback = "Có lỗi xảy ra") {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (data.errors && typeof data.errors === "object") {
    const details = Object.values(data.errors).join("; ");
    return details ? `${data.message || "Dữ liệu không hợp lệ"}: ${details}` : data.message;
  }
  return data.message || fallback;
}
