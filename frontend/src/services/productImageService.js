import { productApi } from "./api";

export const productImageService = {
  getAll: async () => (await productApi.get("/product-images")).data,
  getByProductId: async (productId) => (await productApi.get(`/product-images/product/${productId}`)).data,
  create: async (data) => (await productApi.post("/product-images", data)).data,
  update: async (id, data) => (await productApi.put(`/product-images/${id}`, data)).data,
  remove: async (id) => (await productApi.delete(`/product-images/${id}`)).data,
};
