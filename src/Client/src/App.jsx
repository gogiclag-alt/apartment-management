import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import TenantDashboard from './pages/dashboard/TenantDashboard';
import ApartmentList from './pages/apartments/ApartmentList';
import ApartmentForm from './pages/apartments/ApartmentForm';
import ApartmentDetail from './pages/apartments/ApartmentDetail';
import TenantList from './pages/tenants/TenantList';
import TenantForm from './pages/tenants/TenantForm';
import TenantDetail from './pages/tenants/TenantDetail';
import MaintenanceList from './pages/maintenance/MaintenanceList';
import MaintenanceForm from './pages/maintenance/MaintenanceForm';
import MaintenanceDetail from './pages/maintenance/MaintenanceDetail';
import UserList from './pages/users/UserList';
import UserForm from './pages/users/UserForm';
import UserDetail from './pages/users/UserDetail';

function App() {
  const { isAuthenticated, user } = useAuth();

  const getDashboardComponent = () => {
    if (!user) return null;
    switch (user.role) {
      case 'admin':
        return AdminDashboard;
      case 'manager':
        return ManagerDashboard;
      case 'tenant':
        return TenantDashboard;
      default:
        return Navigate;
    }
  };

  const Dashboard = getDashboardComponent();

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
        }
      />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/apartments"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <ApartmentList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/apartments/new"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <ApartmentForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/apartments/:id"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'tenant']}>
            <Layout>
              <ApartmentDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/apartments/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <ApartmentForm />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenants"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <TenantList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants/new"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <TenantForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants/:id"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'tenant']}>
            <Layout>
              <TenantDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <Layout>
              <TenantForm />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/maintenance"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'tenant']}>
            <Layout>
              <MaintenanceList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/maintenance/new"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'tenant']}>
            <Layout>
              <MaintenanceForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/maintenance/:id"
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'tenant']}>
            <Layout>
              <MaintenanceDetail />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <UserList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/new"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <UserForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <UserDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <UserForm />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* 404 fallback */}
      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}

export default App;