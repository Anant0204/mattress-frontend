import React, { useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/layout/Layout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CustomerOrders from './pages/CustomerOrders';
import OrderDetail from './pages/OrderDetail';
import POSSales from './pages/POSSales';
import Inventory from './pages/Inventory';
import Purchases from './pages/Purchases';
import Suppliers from './pages/Suppliers';
import GoodsReceiving from './pages/GoodsReceiving';
import Deliveries from './pages/Deliveries';
import DeliveryDetail from './pages/DeliveryDetail';
import PaymentsReports from './pages/PaymentsReports';
import Settings from './pages/Settings';

function AppRoutes() {
  const location = useLocation();

  const resetScroll = useCallback(() => {
    const container = document.getElementById('main-scroll-container');
    if (container) {
      container.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      container.scrollTop = 0;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    resetScroll();
  }, [location.pathname, resetScroll]);

  if (location.pathname === '/') {
    return <LandingPage />;
  }

  if (location.pathname === '/login') {
    return <LoginPage />;
  }

  return (
    <Layout>
      <AnimatePresence mode="wait" onExitComplete={resetScroll}>
        <Routes location={location} key={location.pathname}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/orders" element={<CustomerOrders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/pos" element={<POSSales />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/purchases" element={<Purchases />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/receiving" element={<GoodsReceiving />} />
          <Route path="/deliveries" element={<Deliveries />} />
          <Route path="/deliveries/:id" element={<DeliveryDetail />} />
          <Route path="/reports" element={<PaymentsReports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AppProvider>
  );
}
