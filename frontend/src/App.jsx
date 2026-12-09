import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DonorDashboard from './pages/DonorDashboard';
import AdminUtdDashboard from './pages/AdminUtdDashboard';
import AdminLabDashboard from './pages/AdminLabDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Halaman Publik */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage />} />

          {/* Dashboard Pendonor */}
          <Route
            path="/donor"
            element={
              <ProtectedRoute allowedRoles={['pendonor', 'super_admin']}>
                <DonorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dashboard Admin UTD */}
          <Route
            path="/admin-utd"
            element={
              <ProtectedRoute allowedRoles={['admin_utd', 'super_admin']}>
                <AdminUtdDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dashboard Admin Lab */}
          <Route
            path="/admin-lab"
            element={
              <ProtectedRoute allowedRoles={['admin_lab', 'super_admin']}>
                <AdminLabDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dashboard Mitra Rumah Sakit */}
          <Route
            path="/hospital"
            element={
              <ProtectedRoute allowedRoles={['rumah_sakit', 'super_admin']}>
                <HospitalDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dashboard Super Admin */}
          <Route
            path="/super-admin"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}