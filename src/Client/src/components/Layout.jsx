import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  Layout as AntLayout,
  Menu,
  Button,
  Avatar,
  Dropdown,
  theme,
  Breadcrumb,
} from 'antd';
import {
  DashboardOutlined,
  ApartmentOutlined,
  UserOutlined,
  ToolOutlined,
  TeamOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = AntLayout;

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    ...(user?.role === 'admin' || user?.role === 'manager'
      ? [
          {
            key: '/apartments',
            icon: <ApartmentOutlined />,
            label: 'Apartments',
          },
          {
            key: '/tenants',
            icon: <UserOutlined />,
            label: 'Tenants',
          },
        ]
      : []),
    {
      key: '/maintenance',
      icon: <ToolOutlined />,
      label: 'Maintenance',
    },
    ...(user?.role === 'admin'
      ? [
          {
            key: '/users',
            icon: <TeamOutlined />,
            label: 'Users',
          },
        ]
      : []),
    {
      key: '/profile',
      icon: <SettingOutlined />,
      label: 'Profile',
    },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const handleLogout = async () => {
    await logout();
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  const getBreadcrumbItems = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const items = [{ title: 'Home' }];

    let currentPath = '';
    pathSegments.forEach((segment) => {
      currentPath += `/${segment}`;
      const menuItem = menuItems.find((item) => item.key === currentPath);
      if (menuItem) {
        items.push({ title: menuItem.label });
      }
    });

    return items;
  };

  const getSelectedKeys = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const currentPath = `/${pathSegments[0]}`;
    return menuItems.some((item) => item.key === currentPath) ? [currentPath] : [];
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: collapsed ? 16 : 18,
            fontWeight: 'bold',
          }}
        >
          {collapsed ? 'AM' : 'Apartments'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            padding: 0,
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingRight: 24,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: '16px',
              width: 64,
              height: 64,
            }}
          />
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '0 12px',
              }}
            >
              <Avatar
                style={{
                  backgroundColor: '#1890ff',
                  marginRight: 8,
                }}
                icon={<UserOutlined />}
              >
                {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
              </Avatar>
              {!collapsed && (
                <span>
                  {user?.firstName || user?.email}
                  <br />
                  <small style={{ color: '#888' }}>{user?.role}</small>
                </span>
              )}
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            background: colorBgContainer,
            minHeight: 280,
          }}
        >
          <Breadcrumb style={{ marginBottom: 16 }} items={getBreadcrumbItems()} />
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;