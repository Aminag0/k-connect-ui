import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";

export function RoleRedirect() {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'teacher':
      return <Navigate to="/t/home" replace />;
    case 'parent':
      return <Navigate to="/p/home" replace />;
    case 'admin':
      return <Navigate to="/a/home" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}