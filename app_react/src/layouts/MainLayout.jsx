import React, { useState } from 'react';
import { Layout, Menu, Button, theme, Badge, Avatar, Dropdown } from 'antd';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  DashboardOutlined,
  BarcodeOutlined,
  EnvironmentOutlined,
  HistoryOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  SwapOutlined,
  DatabaseOutlined,
  InboxOutlined,
  BarChartOutlined,
  AppstoreOutlined,
  AppstoreAddOutlined,
  MenuOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  TagsOutlined,
  BankOutlined,
  FileTextOutlined,
  ImportOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Header, Sider, Content } = Layout;

const MainLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token: { colorBgContainer } } = theme.useToken();

  const roleCode = user?.role?.role_code;
  const isVendor = roleCode === 'VENDOR';
  const isSuperAdmin = roleCode === 'SUPER_ADMIN';
  const isAdmin = roleCode === 'ADMIN';
  const isUser = roleCode === 'USER';

  const showSidebar = !isVendor && (isSuperAdmin || isAdmin || isUser);
  const showDesktopHeader = !isVendor;

  const menuItems = [
    { key: '/', icon: <AppstoreOutlined />, label: 'Dashboard' },
    { key: '/inventory', icon: <DatabaseOutlined />, label: 'Inventory Manager' },
    {
      key: 'reports',
      icon: <BarChartOutlined />,
      label: 'Reports',
      children: [
        { key: '/reports/pallet-stock', icon: <DatabaseOutlined />, label: 'Stock Matrix' },
        { key: '/reports/pallet-transactions', icon: <HistoryOutlined />, label: 'Transaction Ledger' },
      ]
    },
    ...(isSuperAdmin ? [
      {
        key: 'masters',
        icon: <AppstoreAddOutlined />,
        label: 'Masters',
        children: [
          { key: '/masters/pallets', icon: <BarcodeOutlined />, label: 'Pallet Master' },
          { key: '/masters/pallet-stocks', icon: <DatabaseOutlined />, label: 'Pallet Stock Master' },
          { key: '/masters/locations', icon: <EnvironmentOutlined />, label: 'Location Master' },
          { key: '/masters/location-types', icon: <BankOutlined />, label: 'Location Type Master' },
          { key: '/masters/pallet-types', icon: <BarcodeOutlined />, label: 'Pallet Type Master' },
          { key: '/masters/products', icon: <TagsOutlined />, label: 'Product Master' },
        ]
      },
      {
        key: 'administration',
        icon: <SafetyCertificateOutlined />,
        label: 'Administration',
        children: [
          { key: '/masters/roles', icon: <SafetyCertificateOutlined />, label: 'Role Master' },
          { key: '/masters/users', icon: <TeamOutlined />, label: 'User Master' },
          { key: '/masters/vendors', icon: <TeamOutlined />, label: 'Vendor Master' },
        ]
      }
    ] : []),
  ];

  const userMenuItems = [
    { key: 'profile', label: 'My Profile', icon: <UserOutlined /> },
    { key: 'logout', label: 'Logout', icon: <LogoutOutlined />, onClick: logout },
  ];

  const NavItem = ({ to, icon, label }) => {
    const isActive = location.pathname === to;
    return (
      <Link to={to} className={`nav-item ${isActive ? 'active' : ''}`}>
        {icon}
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {showSidebar && (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="desktop-only"
          theme="dark"
          width={250}
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <img src="/logo.png" alt="Logo" style={{ maxHeight: '48px', maxWidth: '100%', objectFit: 'contain' }} />
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            defaultOpenKeys={['masters', 'reports', 'administration']}
          />
        </Sider>
      )}

      <Layout>
        {showDesktopHeader && (
          <Header className="desktop-only" style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{ fontSize: '16px', width: 64, height: 64 }}
              />
              <span style={{ fontSize: 18, fontWeight: 600, marginLeft: 16 }}>
                Pallet Tracking System
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Dropdown menu={{ items: userMenuItems }}>
                <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar icon={<UserOutlined />} />
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{user?.name || 'User'}</span>
                    <span style={{ fontSize: 11, color: '#8c8c8c' }}>{roleCode}</span>
                  </div>
                </div>
              </Dropdown>
            </div>
          </Header>
        )}

        {isVendor && (
          <div className="mobile-header" style={{ position: 'fixed', width: '100%', top: 0, zIndex: 1000 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MenuOutlined style={{ fontSize: 20 }} />
              <span style={{ fontSize: 16, fontWeight: 600 }}>Inventory Management</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
                <UserOutlined style={{ fontSize: 22, cursor: 'pointer' }} />
              </Dropdown>
            </div>
          </div>
        )}

        <Content className={isVendor ? "layout-content vendor-layout" : "layout-content"}>
          <div style={{ padding: isVendor ? 0 : 24, paddingTop: isVendor ? 56 : 24, paddingBottom: isVendor ? 70 : 24, minHeight: 360 }}>
            {children}
          </div>
        </Content>

        <div className={isVendor ? "mobile-bottom-nav vendor-nav" : "mobile-bottom-nav mobile-only"}>
          {isVendor ? (
            <>
              <NavItem to="/" icon={<AppstoreOutlined style={{ fontSize: 20 }} />} label="Dashboard" />
              <NavItem to="/receipt" icon={<ImportOutlined style={{ fontSize: 20 }} />} label="Receipts" />
              <NavItem to="/transfer" icon={<SwapOutlined style={{ fontSize: 20 }} />} label="Transfer" />
              <NavItem to="/inventory" icon={<DatabaseOutlined style={{ fontSize: 20 }} />} label="Inventory" />
              <NavItem to="/reports" icon={<BarChartOutlined style={{ fontSize: 20 }} />} label="Reports" />
            </>
          ) : (
            <>
              <NavItem to="/" icon={<AppstoreOutlined style={{ fontSize: 20 }} />} label="Dashboard" />
              <NavItem to="/inventory" icon={<DatabaseOutlined style={{ fontSize: 20 }} />} label="Inventory" />
              <NavItem to="/reports/pallet-stock" icon={<BarChartOutlined style={{ fontSize: 20 }} />} label="Reports" />
            </>
          )}
        </div>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
