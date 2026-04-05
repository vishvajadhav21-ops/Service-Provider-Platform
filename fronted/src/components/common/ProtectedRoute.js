import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Loader from "./Loader";

// ─────────────────────────────────────────────
// Props:
//   children        — component to render
//   allowedRoles    — array e.g. ["ADMIN"] or ["CUSTOMER","PROVIDER"]
//                     if not passed, any logged-in user can access
// ─────────────────────────────────────────────

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Still hydrating localStorage — wait
  if (isLoading) return <Loader />;

  // Not logged in — redirect to login, remember where they came from
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;