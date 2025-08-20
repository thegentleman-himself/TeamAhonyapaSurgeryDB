import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authService, requireAuth, requireRole, requirePermission, type AuthenticatedRequest } from "./auth";
import { z } from "zod";
import { insertSurgicalCaseSchema, insertOperatingRoomSchema, insertUserSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // ================================
  // AUTHENTICATION ENDPOINTS
  // ================================

  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const result = await authService.login(username, password);
      if (!result) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Set secure HTTP-only cookie for session
      res.cookie('sessionId', result.sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        sameSite: 'strict'
      });

      res.json({ 
        user: result.user,
        message: "Login successful" 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const sessionId = req.cookies?.sessionId;
      if (sessionId) {
        await authService.logout(sessionId);
      }
      
      res.clearCookie('sessionId');
      res.json({ message: "Logout successful" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get current user endpoint
  app.get("/api/auth/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      res.json({ user: req.user });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Register new user (admin only)
  app.post("/api/auth/register", requireAuth, requireRole('admin'), async (req: AuthenticatedRequest, res) => {
    try {
      const registerSchema = z.object({
        username: z.string().min(3),
        password: z.string().min(6),
        name: z.string().min(2),
        email: z.string().email().optional(),
        role: z.enum(['surgeon', 'admin', 'staff', 'nurse', 'patient']).default('staff'),
        specialty: z.string().optional(),
        phoneNumber: z.string().optional(),
        licenseNumber: z.string().optional(),
        dateOfBirth: z.string().optional(),
        emergencyContact: z.string().optional()
      });

      const userData = registerSchema.parse(req.body);
      const user = await authService.createUser({
        ...userData,
        dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth) : null
      });

      res.status(201).json({ 
        user: { ...user, password: undefined },
        message: "User created successfully" 
      });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // ================================
  // DASHBOARD ENDPOINTS
  // ================================

  // Dashboard metrics endpoint (protected)
  app.get("/api/dashboard/metrics", requireAuth, requirePermission('read', 'dashboard'), async (req: AuthenticatedRequest, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard metrics" });
    }
  });

  // ================================
  // OPERATING ROOM ENDPOINTS
  // ================================

  // Operating rooms endpoints (protected)
  app.get("/api/operating-rooms", requireAuth, requirePermission('read', 'or-status'), async (req: AuthenticatedRequest, res) => {
    try {
      const rooms = await storage.getOperatingRoomsWithCases();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch operating rooms" });
    }
  });

  app.post("/api/operating-rooms", requireAuth, requireRole('admin', 'staff'), async (req: AuthenticatedRequest, res) => {
    try {
      const roomData = insertOperatingRoomSchema.parse(req.body);
      const room = await storage.createOperatingRoom(roomData);
      res.status(201).json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid room data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create operating room" });
      }
    }
  });

  app.put("/api/operating-rooms/:id", requireAuth, requirePermission('update', 'or-status'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const room = await storage.updateOperatingRoom(id, updates);
      if (!room) {
        return res.status(404).json({ error: "Operating room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ error: "Failed to update operating room" });
    }
  });

  // ================================
  // ADMIN ENDPOINTS
  // ================================

  // Get all users (admin only)
  app.get("/api/users", requireAuth, requireRole('admin'), async (req: AuthenticatedRequest, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const safeUsers = users.map(user => ({ ...user, password: undefined }));
      res.json(safeUsers);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Update user (admin only)
  app.put("/api/users/:id", requireAuth, requireRole('admin'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // ================================
  // SURGICAL CASE ENDPOINTS
  // ================================

  // Surgical cases endpoints (protected)
  app.get("/api/surgical-cases", requireAuth, requirePermission('read', 'cases'), async (req: AuthenticatedRequest, res) => {
    try {
      const { status, urgency, surgeon } = req.query;
      let cases;

      if (status) {
        cases = await storage.getSurgicalCasesByStatus(status as string);
      } else if (urgency) {
        cases = await storage.getSurgicalCasesByUrgency(urgency as string);
      } else if (surgeon) {
        cases = await storage.getSurgicalCasesBySurgeon(surgeon as string);
      } else {
        cases = await storage.getSurgicalCasesWithDetails();
      }

      res.json(cases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgical cases" });
    }
  });

  app.get("/api/surgical-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const surgicalCase = await storage.getSurgicalCase(id);
      if (!surgicalCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }
      res.json(surgicalCase);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgical case" });
    }
  });

  app.post("/api/surgical-cases", async (req, res) => {
    try {
      const caseData = insertSurgicalCaseSchema.parse(req.body);
      const surgicalCase = await storage.createSurgicalCase(caseData);
      
      // Create audit log
      await storage.createAuditLog({
        userId: req.body.userId || "system",
        action: "CREATE_SURGICAL_CASE",
        entityType: "surgical_case",
        entityId: surgicalCase.id,
        newValues: JSON.stringify(surgicalCase),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      // Create blockchain log for compliance
      await storage.createBlockchainLog({
        caseId: surgicalCase.id,
        actionType: "CASE_SCHEDULED",
        transactionHash: "0x" + Math.random().toString(16).substring(2, 10) + "...",
        userId: req.body.userId || "system",
        details: `Surgical case scheduled: ${surgicalCase.procedureType}`,
      });

      res.status(201).json(surgicalCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid case data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create surgical case" });
      }
    }
  });

  app.put("/api/surgical-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const oldCase = await storage.getSurgicalCase(id);
      if (!oldCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }

      const updates = req.body;
      const updatedCase = await storage.updateSurgicalCase(id, updates);

      // Create audit log
      await storage.createAuditLog({
        userId: req.body.userId || "system",
        action: "UPDATE_SURGICAL_CASE",
        entityType: "surgical_case",
        entityId: id,
        oldValues: JSON.stringify(oldCase),
        newValues: JSON.stringify(updatedCase),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      // Create blockchain log
      await storage.createBlockchainLog({
        caseId: id,
        actionType: "CASE_UPDATED",
        transactionHash: "0x" + Math.random().toString(16).substring(2, 10) + "...",
        userId: req.body.userId || "system",
        details: `Surgical case updated: ${updates.status ? `Status changed to ${updates.status}` : 'Case details modified'}`,
      });

      res.json(updatedCase);
    } catch (error) {
      res.status(500).json({ error: "Failed to update surgical case" });
    }
  });

  // AI scheduling endpoint
  app.post("/api/surgical-cases/:id/ai-schedule", async (req, res) => {
    try {
      const { id } = req.params;
      const { preferences = {} } = req.body;

      const surgicalCase = await storage.getSurgicalCase(id);
      if (!surgicalCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }

      // Mock AI scheduling logic
      const availableRooms = await storage.getAllOperatingRooms();
      const suitableRoom = availableRooms.find(room => 
        room.status === "available" && 
        room.specialtyEquipment?.some(eq => 
          eq.toLowerCase().includes(surgicalCase.procedureType.toLowerCase())
        )
      );

      if (!suitableRoom) {
        return res.status(400).json({ error: "No suitable operating room available" });
      }

      // Calculate optimal time slot based on urgency and surgeon availability
      const now = new Date();
      let scheduledTime = new Date(now);
      
      switch (surgicalCase.urgency) {
        case "critical":
          scheduledTime.setMinutes(now.getMinutes() + 30);
          break;
        case "urgent":
          scheduledTime.setHours(now.getHours() + 2);
          break;
        case "high":
          scheduledTime.setHours(now.getHours() + 6);
          break;
        default:
          scheduledTime.setDate(now.getDate() + 1);
          scheduledTime.setHours(8, 0, 0, 0);
      }

      // Update the case with AI optimization
      const aiNotes = `AI optimized scheduling: Selected ${suitableRoom.name} based on ${surgicalCase.procedureType} requirements. Estimated optimal time considering urgency level: ${surgicalCase.urgency}.`;
      
      const updatedCase = await storage.updateSurgicalCase(id, {
        orId: suitableRoom.id,
        scheduledTime,
        aiNotes,
        aiOptimized: true,
      });

      // Update room status
      await storage.updateOperatingRoom(suitableRoom.id, {
        status: "preparing",
        currentCaseId: id,
      });

      // Create audit and blockchain logs
      await storage.createAuditLog({
        userId: req.body.userId || "ai-system",
        action: "AI_SCHEDULE_SURGICAL_CASE",
        entityType: "surgical_case",
        entityId: id,
        newValues: JSON.stringify({ orId: suitableRoom.id, scheduledTime, aiOptimized: true }),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      await storage.createBlockchainLog({
        caseId: id,
        actionType: "AI_OPTIMIZATION",
        transactionHash: "0x" + Math.random().toString(16).substring(2, 10) + "...",
        userId: "ai-system",
        details: `AI scheduled case in ${suitableRoom.name} at ${scheduledTime.toISOString()}`,
      });

      res.json({
        case: updatedCase,
        room: suitableRoom,
        aiNotes,
        recommendation: {
          confidence: 0.95,
          reasoning: `Optimal room selection based on equipment compatibility and availability. Urgency level ${surgicalCase.urgency} prioritized in scheduling.`
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to perform AI scheduling" });
    }
  });

  // Surgeons endpoint
  app.get("/api/surgeons", async (req, res) => {
    try {
      const surgeons = await storage.getAllSurgeons();
      res.json(surgeons);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgeons" });
    }
  });

  // Users endpoint
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid user data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create user" });
      }
    }
  });

  // Audit trail endpoint
  app.get("/api/audit-trail", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const auditLogs = await storage.getAuditTrail(limit);
      res.json(auditLogs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch audit trail" });
    }
  });

  // Blockchain logs endpoint
  app.get("/api/blockchain-logs", async (req, res) => {
    try {
      const { caseId } = req.query;
      const logs = await storage.getBlockchainLogs(caseId as string);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blockchain logs" });
    }
  });

  // Team management endpoints
  app.get("/api/surgical-cases/:id/team", async (req, res) => {
    try {
      const { id } = req.params;
      const team = await storage.getSurgicalTeam(id);
      res.json(team);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgical team" });
    }
  });

  app.post("/api/surgical-cases/:id/team", async (req, res) => {
    try {
      const { id } = req.params;
      const { userId, role } = req.body;
      
      const teamMember = await storage.addTeamMember({
        caseId: id,
        userId,
        role,
      });

      await storage.createAuditLog({
        userId: req.body.currentUserId || "system",
        action: "ADD_TEAM_MEMBER",
        entityType: "surgical_team",
        entityId: teamMember.id,
        newValues: JSON.stringify(teamMember),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      res.status(201).json(teamMember);
    } catch (error) {
      res.status(500).json({ error: "Failed to add team member" });
    }
  });

  app.delete("/api/surgical-cases/:id/team/:userId", async (req, res) => {
    try {
      const { id, userId } = req.params;
      const success = await storage.removeTeamMember(id, userId);
      
      if (!success) {
        return res.status(404).json({ error: "Team member not found" });
      }

      await storage.createAuditLog({
        userId: req.body.currentUserId || "system",
        action: "REMOVE_TEAM_MEMBER",
        entityType: "surgical_team",
        entityId: `${id}-${userId}`,
        oldValues: JSON.stringify({ caseId: id, userId }),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove team member" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
