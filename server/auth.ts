import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import type { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import type { User, InsertUser, Session } from "@shared/schema";

export interface AuthenticatedRequest extends Request {
  user?: User;
  session?: Session;
}

export class AuthService {
  private static instance: AuthService;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 12);
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  async createUser(userData: Omit<InsertUser, 'password'> & { password: string }): Promise<User> {
    const hashedPassword = await this.hashPassword(userData.password);
    return await storage.createUser({
      ...userData,
      password: hashedPassword
    });
  }

  async login(username: string, password: string): Promise<{ user: User; sessionId: string } | null> {
    const user = await storage.getUserByUsername(username);
    if (!user || !user.isActive) {
      return null;
    }

    const isPasswordValid = await this.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // Update last login
    await storage.updateUser(user.id, { lastLogin: new Date() });

    // Create session
    const sessionId = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await storage.createSession({
      id: sessionId,
      userId: user.id,
      expiresAt
    });

    return { user: { ...user, password: "" }, sessionId };
  }

  async logout(sessionId: string): Promise<void> {
    await storage.deleteSession(sessionId);
  }

  async validateSession(sessionId: string): Promise<{ user: User; session: Session } | null> {
    const session = await storage.getSession(sessionId);
    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await storage.deleteSession(sessionId);
      }
      return null;
    }

    const user = await storage.getUser(session.userId);
    if (!user || !user.isActive) {
      await storage.deleteSession(sessionId);
      return null;
    }

    return { user: { ...user, password: "" }, session };
  }

  // Role-based permission checks
  hasPermission(user: User, action: string, resource?: string): boolean {
    const permissions = this.getRolePermissions(user.role);
    
    if (permissions.includes('*')) {
      return true; // Admin has all permissions
    }

    const permissionKey = resource ? `${action}:${resource}` : action;
    return permissions.includes(permissionKey) || permissions.includes(action);
  }

  private getRolePermissions(role: string): string[] {
    const rolePermissions: Record<string, string[]> = {
      admin: ['*'], // Admin has all permissions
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

    return rolePermissions[role] || [];
  }

  canAccessResource(user: User, resource: string, resourceOwnerId?: string): boolean {
    // Admin can access everything
    if (user.role === 'admin') {
      return true;
    }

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
}

// Middleware for authentication
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace('Bearer ', '');
  
  if (!sessionId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  AuthService.getInstance().validateSession(sessionId)
    .then(result => {
      if (!result) {
        return res.status(401).json({ error: 'Invalid or expired session' });
      }
      
      req.user = result.user;
      req.session = result.session;
      next();
    })
    .catch(err => {
      console.error('Auth middleware error:', err);
      res.status(500).json({ error: 'Authentication error' });
    });
}

// Middleware for role-based authorization
export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

// Middleware for permission-based authorization
export function requirePermission(action: string, resource?: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const authService = AuthService.getInstance();
    if (!authService.hasPermission(req.user, action, resource)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

export const authService = AuthService.getInstance();