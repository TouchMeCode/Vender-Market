import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "./Spinner";

// Elite Protected Route with Hydration Guard
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Hydration Support: Show spinner while determining session status
  if (loading) {
    return (
      <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner text="Authenticating Session..." />
      </div>
    );
  }

  // If no user session found → Redirect to Gateway
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Enterprise Role Enforcement
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.warn(`⛔ Access Denied for ${user.role} on ${location.pathname}`);
    return <Navigate to="/" replace />;
  }

  return children;
}
