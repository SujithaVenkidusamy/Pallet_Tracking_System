import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InventoryManager from './pages/InventoryManager';
import MobileReceipt from './pages/MobileReceipt';
import StockTransfer from './pages/StockTransfer';
import MobileReports from './pages/MobileReports';
import PalletStatusView from './pages/PalletStatusView';

// Masters
import PalletMaster from './pages/masters/PalletMaster';
import LocationMaster from './pages/masters/LocationMaster';
import RoleMaster from './pages/masters/RoleMaster';
import UserMaster from './pages/masters/UserMaster';
import VendorMaster from './pages/masters/VendorMaster';
import ProductMaster from './pages/masters/ProductMaster';
import LocationTypeMaster from './pages/masters/LocationTypeMaster';
import PalletTypeMaster from './pages/masters/PalletTypeMaster';
import PalletStockMaster from './pages/masters/PalletStockMaster';
import PalletStockReport from './pages/PalletStockReport';
import PalletTransactionReport from './pages/PalletTransactionReport';

const ProtectedRoute = ({ children, rolesAllowed }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  if (rolesAllowed && !rolesAllowed.includes(user?.role?.role_code)) {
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
            
            {/* Common Protected Routes */}
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN', 'ADMIN', 'USER', 'VENDOR']}><InventoryManager /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN', 'ADMIN', 'USER', 'VENDOR']}><ReportsPage /></ProtectedRoute>} />
            <Route path="/reports/pallet-stock" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN', 'ADMIN', 'USER', 'VENDOR']}><PalletStockReport /></ProtectedRoute>} />
            <Route path="/reports/pallet-transactions" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN', 'ADMIN', 'USER', 'VENDOR']}><PalletTransactionReport /></ProtectedRoute>} />

            {/* Super Admin Masters */}
            <Route path="/masters/pallets" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletMaster /></ProtectedRoute>} />
            <Route path="/masters/pallets/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletMaster /></ProtectedRoute>} />
            <Route path="/masters/pallets/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletMaster /></ProtectedRoute>} />

            <Route path="/masters/pallet-stocks" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletStockMaster /></ProtectedRoute>} />
            <Route path="/masters/pallet-stocks/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletStockMaster /></ProtectedRoute>} />
            <Route path="/masters/pallet-stocks/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletStockMaster /></ProtectedRoute>} />

            <Route path="/masters/locations" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationMaster /></ProtectedRoute>} />
            <Route path="/masters/locations/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationMaster /></ProtectedRoute>} />
            <Route path="/masters/locations/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationMaster /></ProtectedRoute>} />

            <Route path="/masters/location-types" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationTypeMaster /></ProtectedRoute>} />
            <Route path="/masters/location-types/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationTypeMaster /></ProtectedRoute>} />
            <Route path="/masters/location-types/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><LocationTypeMaster /></ProtectedRoute>} />

            <Route path="/masters/pallet-types" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletTypeMaster /></ProtectedRoute>} />
            <Route path="/masters/pallet-types/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletTypeMaster /></ProtectedRoute>} />
            <Route path="/masters/pallet-types/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><PalletTypeMaster /></ProtectedRoute>} />

            <Route path="/masters/roles" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><RoleMaster /></ProtectedRoute>} />
            <Route path="/masters/roles/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><RoleMaster /></ProtectedRoute>} />
            <Route path="/masters/roles/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><RoleMaster /></ProtectedRoute>} />

            <Route path="/masters/users" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><UserMaster /></ProtectedRoute>} />
            <Route path="/masters/users/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><UserMaster /></ProtectedRoute>} />
            <Route path="/masters/users/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><UserMaster /></ProtectedRoute>} />
            <Route path="/masters/users/view/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><UserMaster /></ProtectedRoute>} />

            <Route path="/masters/vendors" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><VendorMaster /></ProtectedRoute>} />
            <Route path="/masters/vendors/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><VendorMaster /></ProtectedRoute>} />
            <Route path="/masters/vendors/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><VendorMaster /></ProtectedRoute>} />

            <Route path="/masters/products" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><ProductMaster /></ProtectedRoute>} />
            <Route path="/masters/products/add" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><ProductMaster /></ProtectedRoute>} />
            <Route path="/masters/products/edit/:id" element={<ProtectedRoute rolesAllowed={['SUPER_ADMIN']}><ProductMaster /></ProtectedRoute>} />

            {/* Vendor Mobile Routes */}
            <Route path="/receipt" element={<ProtectedRoute rolesAllowed={['VENDOR']}><MobileReceipt /></ProtectedRoute>} />
            <Route path="/transfer" element={<ProtectedRoute rolesAllowed={['VENDOR']}><StockTransfer /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
};

export default App;
