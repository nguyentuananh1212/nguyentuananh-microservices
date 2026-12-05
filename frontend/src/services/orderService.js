import { orderApi } from "./api";

export const orderService = {
  getAll: async () => (await orderApi.get("/orders")).data,
  getById: async (id) => (await orderApi.get(`/orders/${id}`)).data,
  getByCustomer: async (customerId) => (await orderApi.get(`/orders/customer/${customerId}`)).data,
  getProduct: async (productId) => (await orderApi.get(`/orders/product/${productId}`)).data,
  create: async (data) => (await orderApi.post("/orders", data)).data,
  update: async (id, data) => (await orderApi.put(`/orders/${id}`, data)).data,
  remove: async (id) => (await orderApi.delete(`/orders/${id}`)).data,
};
