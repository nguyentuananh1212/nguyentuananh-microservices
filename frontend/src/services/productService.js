import { productApi } from "./api";

export const productService = {
  getAll: async () => (await productApi.get("/products")).data,
  search: async (params) => (await productApi.get("/products/search", { params })).data,
  getById: async (id) => (await productApi.get(`/products/${id}`)).data,
  create: async (data) => (await productApi.post("/products", data)).data,
  update: async (id, data) => (await productApi.put(`/products/${id}`, data)).data,
  remove: async (id) => (await productApi.delete(`/products/${id}`)).data,
};
