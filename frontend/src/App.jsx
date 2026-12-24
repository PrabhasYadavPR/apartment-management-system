import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Route Guard
import ProtectedRoute from './routes/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import NotFound from './pages/NotFound';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import OwnerManagement from './pages/admin/OwnerManagement';
import TenantManagement from './pages/admin/TenantManagement';
import ApartmentManagement from './pages/admin/ApartmentManagement';
import AmenityManagement from './pages/admin/AmenityManagement';
import ComplaintManagement from './pages/admin/ComplaintManagement';
import BillingManagement from './pages/admin/BillingManagement';

// Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import MyApartment from './pages/owner/MyApartment';
import MyTenants from './pages/owner/MyTenants';
import OwnerComplaints from './pages/owner/OwnerComplaints';
import OwnerBookings from './pages/owner/OwnerBookings';
import OwnerBills from './pages/owner/OwnerBills';

// Tenant Pages
import TenantDashboard from './pages/tenant/TenantDashboard';
import MyComplaints from './pages/tenant/MyComplaints';
import AmenityBooking from './pages/tenant/AmenityBooking';
import MyBills from './pages/tenant/MyBills';

// Common Authenticated Pages
import Profile from './pages/Profile';

function App() {
  return (
    <Routes>
      {/* Public Landing */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="owners" element={<OwnerManagement />} />
        <Route path="tenants" element={<TenantManagement />} />
        <Route path="apartments" element={<ApartmentManagement />} />
        <Route path="amenities" element={<AmenityManagement />} />
        <Route path="complaints" element={<ComplaintManagement />} />
        <Route path="billing" element={<BillingManagement />} />
      </Route>

      {/* Protected Owner Routes */}
      <Route
        path="/owner"
        element={
          <ProtectedRoute allowedRoles={['owner']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/owner/dashboard" replace />} />
        <Route path="dashboard" element={<OwnerDashboard />} />
        <Route path="apartment" element={<MyApartment />} />
        <Route path="tenants" element={<MyTenants />} />
        <Route path="complaints" element={<OwnerComplaints />} />
        <Route path="bookings" element={<OwnerBookings />} />
        <Route path="bills" element={<OwnerBills />} />
      </Route>

      {/* Protected Tenant Routes */}
      <Route
        path="/tenant"
        element={
          <ProtectedRoute allowedRoles={['tenant']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/tenant/dashboard" replace />} />
        <Route path="dashboard" element={<TenantDashboard />} />
        <Route path="complaints" element={<MyComplaints />} />
        <Route path="amenities" element={<AmenityBooking />} />
        <Route path="bills" element={<MyBills />} />
      </Route>

      {/* Common Authenticated Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
