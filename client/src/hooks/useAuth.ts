import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  user: User;
  message: string;
}

interface AuthResponse {
  user: User;
}

export function useAuth() {
  const { data, isLoading } = useQuery<AuthResponse>({
    queryKey: ['/api/auth/me'],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    user: data?.user,
    isLoading,
    isAuthenticated: !!data?.user,
  };
}

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginCredentials): Promise<LoginResponse> => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Login failed');
      }
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Logout failed');
      }
      return await response.json();
    },
    onSuccess: () => {
      // Clear all cached data on logout
      queryClient.clear();
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async (userData: any) => {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Registration failed');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });
}

// Role-based permission checks
export function hasPermission(user: User | undefined, action: string, resource?: string): boolean {
  if (!user) return false;

  // Admin has all permissions
  if (user.role === 'admin') return true;

  const rolePermissions: Record<string, string[]> = {
    surgeon: [
      'read:cases', 'create:cases', 'update:cases',
      'read:patients', 'read:schedule', 'update:schedule',
      'read:or-status', 'read:team', 'update:team',
      'read:reports', 'read:audit'
    ],
    staff: [
      'read:cases', 'create:cases', 'update:cases',
      'read:patients', 'read:schedule', 'create:schedule',
      'read:or-status', 'update:or-status', 'read:team'
    ],
    nurse: [
      'read:cases', 'update:cases', 'read:patients',
      'read:schedule', 'read:or-status', 'read:team'
    ],
    patient: [
      'read:own-cases', 'read:own-schedule', 'update:own-profile'
    ]
  };

  const permissions = rolePermissions[user.role] || [];
  const permissionKey = resource ? `${action}:${resource}` : action;
  
  return permissions.includes('*') || permissions.includes(permissionKey) || permissions.includes(action);
}

export function canAccessResource(user: User | undefined, resource: string, resourceOwnerId?: string): boolean {
  if (!user) return false;

  // Admin can access everything
  if (user.role === 'admin') return true;

  // Patients can only access their own resources
  if (user.role === 'patient') {
    return resourceOwnerId === user.id;
  }

  // Medical staff can access medical resources
  if (['surgeon', 'staff', 'nurse'].includes(user.role)) {
    return ['cases', 'patients', 'schedule', 'or-status', 'team'].includes(resource);
  }

  return false;
}