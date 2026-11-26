import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { LoadingScreen } from '../ui/LoadingScreen';

/** Membungkus rute admin - menolak akses kecuali session valid DAN terdaftar di tabel admins. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, isAdmin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
