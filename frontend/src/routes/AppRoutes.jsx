import { Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ClientLayout from "../layouts/ClientLayout";
import BrandPage from "../pages/admin/BrandPage";
import CategoryPage from "../pages/admin/CategoryPage";
import CustomerPage from "../pages/admin/CustomerPage";
import DashboardPage from "../pages/admin/DashboardPage";
import OrderPage from "../pages/admin/OrderPage";
import PaymentPage from "../pages/admin/PaymentPage";
import ProductPage from "../pages/admin/ProductPage";
import CartPage from "../pages/client/CartPage";
import ClientOrdersPage from "../pages/client/ClientOrdersPage";
import HomePage from "../pages/client/HomePage";
import LoginPage from "../pages/client/LoginPage";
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
        <Route path="/orders" element={<ClientOrdersPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoryPage />} />
        <Route path="brands" element={<BrandPage />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="customers" element={<CustomerPage />} />
        <Route path="orders" element={<OrderPage />} />
        <Route path="payments" element={<PaymentPage />} />
      </Route>
    </Routes>
  );
}
