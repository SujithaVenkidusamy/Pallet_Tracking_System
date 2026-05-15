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
  MenuOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Header, Sider, Content } = Layout;

const MainLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();

  const isVendor = user?.role?.role_code === 'VENDOR';
  const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user?.role?.role_code);
  const isRegularUser = user?.role?.role_code === 'USER';

  const showSidebar = !isVendor && (isAdmin || isRegularUser);
  const showDesktopHeader = !isVendor;

  const menuItems = [
    ...(isAdmin || isRegularUser ? [
      { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
      { key: '/inventory', icon: <DatabaseOutlined />, label: 'Inventory Manager' },
      { key: '/pallets', icon: <BarcodeOutlined />, label: 'Pallet Master' },
      { key: '/warehouses', icon: <EnvironmentOutlined />, label: 'Warehouse Master' },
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
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
            {collapsed ? 'PT' : 'PALLET TRACK'}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
      )}
      
      <Layout>
        {/* Desktop Header */}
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
                {menuItems.find(item => item.key === location.pathname)?.label || 'Pallet Tracking System'}
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Badge count={5}>
                <BellOutlined style={{ fontSize: 20, cursor: 'pointer' }} />
              </Badge>
              <Dropdown menu={{ items: userMenuItems }}>
                <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar icon={<UserOutlined />} />
                  <span className="desktop-only">{user?.name || 'User'}</span>
                </div>
              </Dropdown>
            </div>
          </Header>
        )}

        {/* Global Mobile Header for Vendors */}
        {isVendor && (
          <div className="mobile-header" style={{ position: 'fixed', width: '100%', top: 0, zIndex: 1000 }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <MenuOutlined style={{ fontSize: 20 }} />
                <span style={{ fontSize: 16, fontWeight: 600 }}>Inventory Management</span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <BellOutlined style={{ fontSize: 20 }} />
                <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
                  <UserOutlined style={{ fontSize: 22, cursor: 'pointer' }} />
                </Dropdown>
             </div>
          </div>
        )}
        
        <Content className={isVendor ? "layout-content vendor-layout" : "layout-content"}>
          {children}
        </Content>

        <div className={isVendor ? "mobile-bottom-nav vendor-nav" : "mobile-bottom-nav mobile-only"}>
          <NavItem to="/" icon={<AppstoreOutlined style={{ fontSize: 20 }} />} label="Dashboard" />
          <NavItem to="/receipt" icon={<InboxOutlined style={{ fontSize: 20 }} />} label="Inventory" />
          <NavItem to="/transfer" icon={<SwapOutlined style={{ fontSize: 20 }} />} label="Transfer" />
          <NavItem to="/reports" icon={<BarChartOutlined style={{ fontSize: 20 }} />} label="Reports" />
        </div>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
