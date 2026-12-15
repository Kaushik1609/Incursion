import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FoodVerseProvider } from './context/FoodVerseContext';
import { RealityGlitchProvider } from './context/RealityGlitchContext';
import Toast from './components/Toast';
import MemePopup from './components/MemePopup';
import VideoPopup from './components/VideoPopup';
import GlitchWarningBanner from './components/GlitchWarningBanner';

// Customer Side
import CustomerLayout from './components/customer/CustomerLayout';
import HomePage from './pages/customer/HomePage';
import RestaurantsPage from './pages/customer/RestaurantsPage';
import RestaurantDetailPage from './pages/customer/RestaurantDetailPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrdersPage from './pages/customer/OrdersPage';
import ProfilePage from './pages/customer/ProfilePage';

// Admin Side
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminMenuPage from './pages/admin/AdminMenuPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminStaffPage from './pages/admin/AdminStaffPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <FoodVerseProvider>
      <BrowserRouter>
        <RealityGlitchProvider>
          <Toast />
          <MemePopup />
          <VideoPopup />
          <GlitchWarningBanner />
          <Routes>
          {/* Customer Platform Routes */}
          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<HomePage />} />
            <Route path="restaurants" element={<RestaurantsPage />} />
            <Route path="restaurant/:id" element={<RestaurantDetailPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Platform Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="menu" element={<AdminMenuPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="staff" element={<AdminStaffPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RealityGlitchProvider>
      </BrowserRouter>
    </FoodVerseProvider>
  );
}
