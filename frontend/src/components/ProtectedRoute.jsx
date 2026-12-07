import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ role, children }) {
  const {
    hasUser,
    hasAdmin,
    hasResponder,
    loading,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  const authenticated =
    role === "admin"
      ? hasAdmin
      : role === "responder"
      ? hasResponder
      : hasUser;

  if (!authenticated) {
    const loginPath =
      role === "admin"
        ? "/admin/login"
        : role === "responder"
        ? "/responder/login"
        : "/login";

    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}