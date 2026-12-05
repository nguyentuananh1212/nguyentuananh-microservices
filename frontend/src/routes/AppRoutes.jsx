import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ClientLayout from "../layouts/ClientLayout";
import BrandPage from "../pages/admin/BrandPage";
import CategoryPage from "../pages/admin/CategoryPage";
import DashboardPage from "../pages/admin/DashboardPage";
import OrderPage from "../pages/admin/OrderPage";
import ProductPage from "../pages/admin/ProductPage";
import CartPage from "../pages/client/CartPage";
import HomePage from "../pages/client/HomePage";
import OrderSuccessPage from "../pages/client/OrderSuccessPage";
import ProductDetailPage from "../pages/client/ProductDetailPage";
import ProductListPage from "../pages/client/ProductListPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<ClientLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoryPage />} />
        <Route path="brands" element={<BrandPage />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="orders" element={<OrderPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
