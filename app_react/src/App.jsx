import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InventoryManager from './pages/InventoryManager';
import PalletMaster from './pages/PalletMaster';
import MobileReceipt from './pages/MobileReceipt';
import StockTransfer from './pages/StockTransfer';
import MobileReports from './pages/MobileReports';
import PalletStatusView from './pages/PalletStatusView';
import WarehouseMaster from './pages/WarehouseMaster';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  if (roleRequired && user?.role?.role_code !== roleRequired) {
    return <Navigate to="/" />;
  }

  return <MainLayout>{children}</MainLayout>;
};

const ReportsPage = () => {
  const { user } = useAuth();
  return user?.role?.role_code === 'VENDOR' ? <MobileReports /> : <PalletStatusView />;
};

const App = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          fontFamily: 'Inter, sans-serif',
          borderRadius: 8,
        },
      }}
    >
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute><InventoryManager /></ProtectedRoute>} />
            <Route path="/pallets" element={<ProtectedRoute><PalletMaster /></ProtectedRoute>} />
            <Route path="/receipt" element={<ProtectedRoute roleRequired="VENDOR"><MobileReceipt /></ProtectedRoute>} />
            <Route path="/transfer" element={<ProtectedRoute roleRequired="VENDOR"><StockTransfer /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
            <Route path="/warehouses" element={<ProtectedRoute><WarehouseMaster /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
};

export default App;
