import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles = [] }) {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // Pas connecté : pas de user
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Rôle non autorisé
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  // Autorisé : on affiche les enfants
  return children;
}

export default ProtectedRoute;
