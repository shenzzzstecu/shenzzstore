import { Navigate, Route, Routes } from 'react-router-dom';
import Intro from './pages/Intro';
import Home from './pages/Home';
import Sosial from './pages/Sosial';
import Robux from './pages/Robux';
import Cinematic from './pages/Cinematic';
import Checkout from './pages/Checkout';
import Lacak from './pages/Lacak';
import AdminLogin from './pages/admin/Login';
import AdminOverview from './pages/admin/AdminOverview';
import AdminOrders from './pages/admin/AdminOrders';
import AdminSaldo from './pages/admin/AdminSaldo';
import AdminRobux from './pages/admin/AdminRobux';
import AdminCinematic from './pages/admin/AdminCinematic';
import AdminSettings from './pages/admin/AdminSettings';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Intro />} />
      <Route path="/home" element={<Home />} />
      <Route path="/sosial" element={<Sosial />} />
      <Route path="/robux" element={<Robux />} />
      <Route path="/cinematic" element={<Cinematic />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/lacak" element={<Lacak />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="pesanan" element={<AdminOrders />} />
        <Route path="saldo" element={<AdminSaldo />} />
        <Route path="robux" element={<AdminRobux />} />
        <Route path="cinematic" element={<AdminCinematic />} />
        <Route path="pengaturan" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
