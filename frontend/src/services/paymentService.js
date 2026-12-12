import { paymentApi } from "./api";

export const paymentService = {
  getAll: async () => (await paymentApi.get("/payments")).data,
  search: async (params) => (await paymentApi.get("/payments/search", { params })).data,
  getByOrder: async (orderId) => (await paymentApi.get(`/payments/order/${orderId}`)).data,
  getById: async (id) => (await paymentApi.get(`/payments/${id}`)).data,
  create: async (data) => (await paymentApi.post("/payments", data)).data,
  refund: async (id) => (await paymentApi.put(`/payments/${id}/refund`)).data,
  remove: async (id) => (await paymentApi.delete(`/payments/${id}`)).data,
};
