import { orderApi } from "./api";

export const cartService = {
  getAll: async () => (await orderApi.get("/carts")).data,
  getById: async (id) => (await orderApi.get(`/carts/${id}`)).data,
  getByCustomer: async (customerId) => (await orderApi.get(`/carts/customer/${customerId}`)).data,
  create: async (data) => (await orderApi.post("/carts", data)).data,
  update: async (id, data) => (await orderApi.put(`/carts/${id}`, data)).data,
  remove: async (id) => (await orderApi.delete(`/carts/${id}`)).data,
};
