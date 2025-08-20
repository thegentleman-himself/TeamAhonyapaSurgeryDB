import { ReactNode } from "react";
import { useAuth, hasPermission } from "@/hooks/useAuth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredPermission?: string;
  requiredResource?: string;
  allowedRoles?: string[];
  fallback?: ReactNode;
}

export function ProtectedRoute({
  children,
  requiredPermission,
  requiredResource,
  allowedRoles,
  fallback
}: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return fallback || (
      <Alert variant="destructive">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          You must be logged in to access this feature.
        </AlertDescription>
      </Alert>
    );
  }

  // Check role-based access
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return fallback || (
      <Alert variant="destructive">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          You don't have permission to access this feature. Required roles: {allowedRoles.join(', ')}
        </AlertDescription>
      </Alert>
    );
  }

  // Check permission-based access
  if (requiredPermission && !hasPermission(user, requiredPermission, requiredResource)) {
    return fallback || (
      <Alert variant="destructive">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          You don't have the required permissions to access this feature.
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}