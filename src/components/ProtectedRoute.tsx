// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // AuthContext'i kullanacağız

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isLoggedIn } = useAuth(); // AuthContext'ten giriş durumunu al

  if (!isLoggedIn) {
    // Eğer kullanıcı giriş yapmamışsa, login sayfasına yönlendir
    return <Navigate to="/login" replace />;
  }

  // Eğer giriş yapmışsa, çocuk bileşenleri veya Outlet'i render et
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;