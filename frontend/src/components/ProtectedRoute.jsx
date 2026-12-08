import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function getHomeForRole(role) {
  if (role === 'agent') return '/agent';
  if (role === 'customer') return '/my-parcels';
  return '/';
}

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={getHomeForRole(role)} replace />;
  }

  return children;
}
