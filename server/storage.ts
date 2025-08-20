import { 
  type Session,
  type InsertSession,
  type User, 
  type InsertUser,
  type OperatingRoom,
  type InsertOperatingRoom,
  type SurgicalCase,
  type InsertSurgicalCase,
  type SurgicalTeam,
  type InsertSurgicalTeam,
  type BlockchainLog,
  type InsertBlockchainLog,
  type AuditTrail,
  type InsertAuditTrail,
  type PatientMedicalHistory,
  type InsertPatientMedicalHistory,
  type SurgicalCaseWithDetails,
  type OperatingRoomWithCase
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session operations
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  deleteSession(id: string): Promise<boolean>;

  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  getAllSurgeons(): Promise<User[]>;
  getAllUsers(): Promise<User[]>;
  
  // Patient medical history
  createPatientMedicalHistory(history: InsertPatientMedicalHistory): Promise<PatientMedicalHistory>;
  getPatientMedicalHistory(patientId: string): Promise<PatientMedicalHistory[]>;

  // Operating Room operations
  getOperatingRoom(id: string): Promise<OperatingRoom | undefined>;
  getAllOperatingRooms(): Promise<OperatingRoom[]>;
  createOperatingRoom(room: InsertOperatingRoom): Promise<OperatingRoom>;
  updateOperatingRoom(id: string, updates: Partial<InsertOperatingRoom>): Promise<OperatingRoom | undefined>;
  getOperatingRoomsWithCases(): Promise<OperatingRoomWithCase[]>;

  // Surgical Case operations
  getSurgicalCase(id: string): Promise<SurgicalCase | undefined>;
  getAllSurgicalCases(): Promise<SurgicalCase[]>;
  createSurgicalCase(surgicalCase: InsertSurgicalCase): Promise<SurgicalCase>;
  updateSurgicalCase(id: string, updates: Partial<InsertSurgicalCase>): Promise<SurgicalCase | undefined>;
  getSurgicalCasesWithDetails(): Promise<SurgicalCaseWithDetails[]>;
  getSurgicalCasesByStatus(status: string): Promise<SurgicalCase[]>;
  getSurgicalCasesByUrgency(urgency: string): Promise<SurgicalCase[]>;
  getSurgicalCasesBySurgeon(surgeonId: string): Promise<SurgicalCase[]>;

  // Surgical Team operations
  getSurgicalTeam(caseId: string): Promise<SurgicalTeam[]>;
  addTeamMember(team: InsertSurgicalTeam): Promise<SurgicalTeam>;
  removeTeamMember(caseId: string, userId: string): Promise<boolean>;

  // Blockchain Log operations
  createBlockchainLog(log: InsertBlockchainLog): Promise<BlockchainLog>;
  getBlockchainLogs(caseId?: string): Promise<BlockchainLog[]>;

  // Audit Trail operations
  createAuditLog(audit: InsertAuditTrail): Promise<AuditTrail>;
  getAuditTrail(limit?: number): Promise<AuditTrail[]>;

  // Dashboard analytics
  getDashboardMetrics(): Promise<{
    activeCases: number;
    orUtilization: number;
    emergencyCases: number;
    aiOptimization: number;
  }>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private users: Map<string, User>;
  private operatingRooms: Map<string, OperatingRoom>;
  private surgicalCases: Map<string, SurgicalCase>;
  private surgicalTeams: Map<string, SurgicalTeam[]>;
  private blockchainLogs: Map<string, BlockchainLog>;
  private auditTrail: AuditTrail[];
  private patientMedicalHistory: Map<string, PatientMedicalHistory[]>;

  constructor() {
    this.sessions = new Map();
    this.users = new Map();
    this.operatingRooms = new Map();
    this.surgicalCases = new Map();
    this.surgicalTeams = new Map();
    this.blockchainLogs = new Map();
    this.auditTrail = [];
    this.patientMedicalHistory = new Map();

    // Initialize with sample data
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create sample users - Note: In production, passwords should be hashed
    const users = [
      { username: "dchen", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "Dr. Sarah Chen", role: "surgeon" as const, specialty: "Neurosurgery", email: "sarah.chen@hospital.com", licenseNumber: "MD123456" },
      { username: "dmartinez", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "Dr. Roberto Martinez", role: "surgeon" as const, specialty: "Cardiac Surgery", email: "roberto.martinez@hospital.com", licenseNumber: "MD789012" },
      { username: "djohnson", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "Dr. Emily Johnson", role: "surgeon" as const, specialty: "Trauma Surgery", email: "emily.johnson@hospital.com", licenseNumber: "MD345678" },
      { username: "dwilliams", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "Dr. Michael Williams", role: "surgeon" as const, specialty: "General Surgery", email: "michael.williams@hospital.com", licenseNumber: "MD901234" },
      { username: "admin", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "Administrator", role: "admin" as const, specialty: null, email: "admin@hospital.com" },
      { username: "patient1", password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFJaqnPJ7GjRS", name: "John Doe", role: "patient" as const, email: "john.doe@email.com", dateOfBirth: new Date("1985-05-15"), emergencyContact: "Jane Doe - (555) 123-4567" }
    ];

    users.forEach(user => {
      const id = randomUUID();
      this.users.set(id, { 
        ...user, 
        id, 
        isAvailable: true, 
        isActive: true,
        phoneNumber: null,
        lastLogin: null,
        createdAt: new Date() 
      });
    });

    // Create sample operating rooms
    const rooms = [
      { name: "OR-1", specialtyEquipment: ["Cardiac Monitor", "Da Vinci Robot"], status: "occupied" as const, capacity: 1 },
      { name: "OR-2", specialtyEquipment: ["General Surgery Setup"], status: "preparing" as const, capacity: 1 },
      { name: "OR-3", specialtyEquipment: ["Neurosurgery Equipment"], status: "available" as const, capacity: 1 },
      { name: "OR-4", specialtyEquipment: ["MRI Compatible Suite"], status: "maintenance" as const, capacity: 1 }
    ];

    rooms.forEach(room => {
      const id = randomUUID();
      this.operatingRooms.set(id, { ...room, id, currentCaseId: null, createdAt: new Date() });
    });
  }

  // Session operations
  async createSession(insertSession: InsertSession): Promise<Session> {
    const session: Session = {
      ...insertSession,
      createdAt: new Date()
    };
    this.sessions.set(session.id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      role: insertUser.role || "staff",
      specialty: insertUser.specialty || null,
      isAvailable: insertUser.isAvailable ?? true
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllSurgeons(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === "surgeon");
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Patient medical history operations
  async createPatientMedicalHistory(insertHistory: InsertPatientMedicalHistory): Promise<PatientMedicalHistory> {
    const id = randomUUID();
    const history: PatientMedicalHistory = {
      ...insertHistory,
      id,
      createdAt: new Date()
    };
    
    const existingHistory = this.patientMedicalHistory.get(insertHistory.patientId) || [];
    existingHistory.push(history);
    this.patientMedicalHistory.set(insertHistory.patientId, existingHistory);
    
    return history;
  }

  async getPatientMedicalHistory(patientId: string): Promise<PatientMedicalHistory[]> {
    return this.patientMedicalHistory.get(patientId) || [];
  }

  // Operating Room operations
  async getOperatingRoom(id: string): Promise<OperatingRoom | undefined> {
    return this.operatingRooms.get(id);
  }

  async getAllOperatingRooms(): Promise<OperatingRoom[]> {
    return Array.from(this.operatingRooms.values());
  }

  async createOperatingRoom(insertRoom: InsertOperatingRoom): Promise<OperatingRoom> {
    const id = randomUUID();
    const room: OperatingRoom = { 
      ...insertRoom, 
      id, 
      createdAt: new Date(),
      status: insertRoom.status || "available",
      specialtyEquipment: insertRoom.specialtyEquipment || null,
      currentCaseId: insertRoom.currentCaseId || null,
      capacity: insertRoom.capacity || 1
    };
    this.operatingRooms.set(id, room);
    return room;
  }

  async updateOperatingRoom(id: string, updates: Partial<InsertOperatingRoom>): Promise<OperatingRoom | undefined> {
    const room = this.operatingRooms.get(id);
    if (!room) return undefined;
    
    const updatedRoom = { ...room, ...updates };
    this.operatingRooms.set(id, updatedRoom);
    return updatedRoom;
  }

  async getOperatingRoomsWithCases(): Promise<OperatingRoomWithCase[]> {
    const rooms = Array.from(this.operatingRooms.values());
    const roomsWithCases: OperatingRoomWithCase[] = [];

    for (const room of rooms) {
      let currentCase: SurgicalCaseWithDetails | undefined;
      
      if (room.currentCaseId) {
        const surgicalCase = this.surgicalCases.get(room.currentCaseId);
        if (surgicalCase) {
          const surgeon = this.users.get(surgicalCase.surgeonId);
          const team = this.surgicalTeams.get(surgicalCase.id) || [];
          const teamWithUsers = team.map(member => ({
            ...member,
            user: this.users.get(member.userId)!
          }));

          currentCase = {
            ...surgicalCase,
            surgeon: surgeon!,
            operatingRoom: room,
            team: teamWithUsers
          };
        }
      }

      roomsWithCases.push({ ...room, currentCase });
    }

    return roomsWithCases;
  }

  // Surgical Case operations
  async getSurgicalCase(id: string): Promise<SurgicalCase | undefined> {
    return this.surgicalCases.get(id);
  }

  async getAllSurgicalCases(): Promise<SurgicalCase[]> {
    return Array.from(this.surgicalCases.values());
  }

  async createSurgicalCase(insertCase: InsertSurgicalCase): Promise<SurgicalCase> {
    const id = randomUUID();
    const now = new Date();
    const surgicalCase: SurgicalCase = { 
      ...insertCase, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status: insertCase.status || "scheduled",
      urgency: insertCase.urgency || "normal",
      estimatedDuration: insertCase.estimatedDuration || 120,
      orId: insertCase.orId || null,
      scheduledTime: insertCase.scheduledTime || null,
      actualStartTime: insertCase.actualStartTime || null,
      actualEndTime: insertCase.actualEndTime || null,
      aiNotes: insertCase.aiNotes || null,
      aiOptimized: insertCase.aiOptimized ?? false,
      patientAge: insertCase.patientAge ?? null,
      procedureDescription: insertCase.procedureDescription ?? null
    };
    this.surgicalCases.set(id, surgicalCase);
    return surgicalCase;
  }

  async updateSurgicalCase(id: string, updates: Partial<InsertSurgicalCase>): Promise<SurgicalCase | undefined> {
    const surgicalCase = this.surgicalCases.get(id);
    if (!surgicalCase) return undefined;
    
    const updatedCase = { ...surgicalCase, ...updates, updatedAt: new Date() };
    this.surgicalCases.set(id, updatedCase);
    return updatedCase;
  }

  async getSurgicalCasesWithDetails(): Promise<SurgicalCaseWithDetails[]> {
    const cases = Array.from(this.surgicalCases.values());
    const casesWithDetails: SurgicalCaseWithDetails[] = [];

    for (const surgicalCase of cases) {
      const surgeon = this.users.get(surgicalCase.surgeonId);
      const operatingRoom = surgicalCase.orId ? this.operatingRooms.get(surgicalCase.orId) : undefined;
      const team = this.surgicalTeams.get(surgicalCase.id) || [];
      const teamWithUsers = team.map(member => ({
        ...member,
        user: this.users.get(member.userId)!
      }));

      if (surgeon) {
        casesWithDetails.push({
          ...surgicalCase,
          surgeon,
          operatingRoom,
          team: teamWithUsers
        });
      }
    }

    return casesWithDetails;
  }

  async getSurgicalCasesByStatus(status: string): Promise<SurgicalCase[]> {
    return Array.from(this.surgicalCases.values()).filter(c => c.status === status);
  }

  async getSurgicalCasesByUrgency(urgency: string): Promise<SurgicalCase[]> {
    return Array.from(this.surgicalCases.values()).filter(c => c.urgency === urgency);
  }

  async getSurgicalCasesBySurgeon(surgeonId: string): Promise<SurgicalCase[]> {
    return Array.from(this.surgicalCases.values()).filter(c => c.surgeonId === surgeonId);
  }

  // Surgical Team operations
  async getSurgicalTeam(caseId: string): Promise<SurgicalTeam[]> {
    return this.surgicalTeams.get(caseId) || [];
  }

  async addTeamMember(insertTeam: InsertSurgicalTeam): Promise<SurgicalTeam> {
    const id = randomUUID();
    const teamMember: SurgicalTeam = { ...insertTeam, id, createdAt: new Date() };
    
    const existingTeam = this.surgicalTeams.get(insertTeam.caseId) || [];
    existingTeam.push(teamMember);
    this.surgicalTeams.set(insertTeam.caseId, existingTeam);
    
    return teamMember;
  }

  async removeTeamMember(caseId: string, userId: string): Promise<boolean> {
    const team = this.surgicalTeams.get(caseId);
    if (!team) return false;
    
    const filteredTeam = team.filter(member => member.userId !== userId);
    this.surgicalTeams.set(caseId, filteredTeam);
    return true;
  }

  // Blockchain Log operations
  async createBlockchainLog(insertLog: InsertBlockchainLog): Promise<BlockchainLog> {
    const id = randomUUID();
    const log: BlockchainLog = { 
      ...insertLog, 
      id, 
      timestamp: new Date(),
      blockNumber: insertLog.blockNumber ?? Math.floor(Math.random() * 1000000),
      details: insertLog.details ?? null,
      caseId: insertLog.caseId ?? null
    };
    this.blockchainLogs.set(id, log);
    return log;
  }

  async getBlockchainLogs(caseId?: string): Promise<BlockchainLog[]> {
    const logs = Array.from(this.blockchainLogs.values());
    return caseId ? logs.filter(log => log.caseId === caseId) : logs;
  }

  // Audit Trail operations
  async createAuditLog(insertAudit: InsertAuditTrail): Promise<AuditTrail> {
    const id = randomUUID();
    const audit: AuditTrail = { 
      ...insertAudit, 
      id, 
      timestamp: new Date(),
      oldValues: insertAudit.oldValues ?? null,
      newValues: insertAudit.newValues ?? null,
      ipAddress: insertAudit.ipAddress ?? null,
      userAgent: insertAudit.userAgent ?? null
    };
    this.auditTrail.push(audit);
    return audit;
  }

  async getAuditTrail(limit: number = 50): Promise<AuditTrail[]> {
    return this.auditTrail
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Dashboard analytics
  async getDashboardMetrics(): Promise<{
    activeCases: number;
    orUtilization: number;
    emergencyCases: number;
    aiOptimization: number;
  }> {
    const cases = Array.from(this.surgicalCases.values());
    const rooms = Array.from(this.operatingRooms.values());
    
    const activeCases = cases.filter(c => c.status === "scheduled" || c.status === "in_progress").length;
    const emergencyCases = cases.filter(c => c.urgency === "critical" || c.urgency === "urgent").length;
    const occupiedRooms = rooms.filter(r => r.status === "occupied" || r.status === "preparing").length;
    const orUtilization = Math.round((occupiedRooms / rooms.length) * 100);
    const aiOptimizedCases = cases.filter(c => c.aiOptimized).length;
    const aiOptimization = cases.length > 0 ? Math.round((aiOptimizedCases / cases.length) * 100) : 0;

    return {
      activeCases,
      orUtilization,
      emergencyCases,
      aiOptimization
    };
  }

  private generateMockHash(): string {
    return "0x" + Math.random().toString(16).substring(2, 10) + "...";
  }
}

export const storage = new MemStorage();
