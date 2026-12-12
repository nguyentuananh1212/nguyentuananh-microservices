import { orderApi } from "./api";

export const orderService = {
  getAll: async () => (await orderApi.get("/orders")).data,
  search: async (params) => (await orderApi.get("/orders/search", { params })).data,
  getById: async (id) => (await orderApi.get(`/orders/${id}`)).data,
  getByCustomer: async (customerId) => (await orderApi.get(`/orders/customer/${customerId}`)).data,
  getProduct: async (productId) => (await orderApi.get(`/orders/product/${productId}`)).data,
  create: async (data) => (await orderApi.post("/orders", data)).data,
  update: async (id, data) => (await orderApi.put(`/orders/${id}`, data)).data,
  cancel: async (id) => (await orderApi.put(`/orders/${id}/cancel`)).data,
  remove: async (id) => (await orderApi.delete(`/orders/${id}`)).data,
};
