import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from '@/components/common/Navbar.jsx';
import Footer from '@/components/common/Footer.jsx';
import PrivateRoute from '@/components/guards/PrivateRoute.jsx';

import HomePage from '@/pages/storefront/HomePage.jsx';
import ProductsPage from '@/pages/storefront/ProductsPage.jsx';
import ProductDetailPage from '@/pages/storefront/ProductDetailPage.jsx';
import CategoryPage from '@/pages/storefront/CategoryPage.jsx';
import CartPage from '@/pages/storefront/CartPage.jsx';

import LoginPage from '@/pages/admin/LoginPage.jsx';
import DashboardPage from '@/pages/admin/DashboardPage.jsx';
import ProductsAdminPage from '@/pages/admin/ProductsAdminPage.jsx';
import DuplicatesPage from '@/pages/admin/DuplicatesPage.jsx';
import SyncLogPage from '@/pages/admin/SyncLogPage.jsx';
import CategoriesPage from '@/pages/admin/CategoriesPage.jsx';

import NotFoundPage from '@/pages/NotFoundPage.jsx';

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950">
      {!isAdminRoute && <Navbar />}
      <main className={isAdminRoute ? 'flex-1' : 'flex-1'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/cart" element={<CartPage />} />

          <Route path="/admin/login" element={<LoginPage />} />

          <Route element={<PrivateRoute />}>
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/products" element={<ProductsAdminPage />} />
            <Route path="/admin/duplicates" element={<DuplicatesPage />} />
            <Route path="/admin/logs" element={<SyncLogPage />} />
            <Route path="/admin/categories" element={<CategoriesPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}
