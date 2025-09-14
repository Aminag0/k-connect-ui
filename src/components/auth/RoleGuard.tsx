import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import type { User } from "@/lib/types";

interface RoleGuardProps {
  allowedRoles: User['role'][];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}