
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({
  children,
  allowedRoles = [],
  allowedProviderTypes = []
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <p style={{ textAlign: "center", padding: "40px" }}>
        Checking login session...
      </p>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/" replace />;
  }

  // Check the user's assigned and verified provider facility types.
  if (allowedProviderTypes.length > 0) {
    const facilities = user.provider_facilities || [];

    const hasPermission = facilities.some(facility =>
      allowedProviderTypes.includes(facility.provider_type)
    );

    if (!hasPermission) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
