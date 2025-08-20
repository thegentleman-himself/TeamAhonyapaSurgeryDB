import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const urgencyEnum = pgEnum("urgency", ["critical", "urgent", "high", "normal", "low"]);
export const caseStatusEnum = pgEnum("case_status", ["scheduled", "in_progress", "completed", "cancelled", "delayed"]);
export const orStatusEnum = pgEnum("or_status", ["available", "occupied", "maintenance", "preparing"]);
export const userRoleEnum = pgEnum("user_role", ["surgeon", "admin", "staff", "nurse", "patient"]);
export const procedureTypeEnum = pgEnum("procedure_type", [
  "cardiac", "neurosurgery", "orthopedic", "general", "emergency", "trauma", "plastic", "urology", "gynecology"
]);

// Session storage table for authentication
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").unique(),
  role: userRoleEnum("role").notNull().default("staff"),
  specialty: text("specialty"),
  isAvailable: boolean("is_available").notNull().default(true),
  phoneNumber: text("phone_number"),
  licenseNumber: text("license_number"), // for surgeons
  dateOfBirth: timestamp("date_of_birth"), // for patients
  emergencyContact: text("emergency_contact"), // for patients
  lastLogin: timestamp("last_login"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Patient medical history
export const patientMedicalHistory = pgTable("patient_medical_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  condition: text("condition").notNull(),
  diagnosedDate: timestamp("diagnosed_date"),
  status: text("status").notNull().default("active"), // active, resolved, chronic
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Operating Rooms table
export const operatingRooms = pgTable("operating_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  specialtyEquipment: text("specialty_equipment").array(),
  status: orStatusEnum("status").notNull().default("available"),
  currentCaseId: varchar("current_case_id"),
  capacity: integer("capacity").notNull().default(1),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Surgical Cases table
export const surgicalCases = pgTable("surgical_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").notNull(),
  patientName: text("patient_name").notNull(),
  patientAge: integer("patient_age"),
  medicalRecordNumber: text("medical_record_number").notNull(),
  procedureType: procedureTypeEnum("procedure_type").notNull(),
  procedureDescription: text("procedure_description"),
  surgeonId: varchar("surgeon_id").notNull(),
  urgency: urgencyEnum("urgency").notNull().default("normal"),
  status: caseStatusEnum("status").notNull().default("scheduled"),
  estimatedDuration: integer("estimated_duration_minutes").notNull(),
  orId: varchar("or_id"),
  scheduledTime: timestamp("scheduled_time"),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  aiNotes: text("ai_notes"),
  aiOptimized: boolean("ai_optimized").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Surgical Teams table
export const surgicalTeams = pgTable("surgical_teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(), // surgeon, anesthesiologist, nurse, etc.
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Blockchain Logs table (for audit compliance)
export const blockchainLogs = pgTable("blockchain_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id"),
  actionType: text("action_type").notNull(),
  transactionHash: text("transaction_hash").notNull(),
  blockNumber: integer("block_number"),
  userId: varchar("user_id").notNull(),
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
  details: text("details"),
});

// Audit Trail table
export const auditTrail = pgTable("audit_trail", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(), // case, or, user, etc.
  entityId: varchar("entity_id").notNull(),
  oldValues: text("old_values"), // JSON string
  newValues: text("new_values"), // JSON string
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertOperatingRoomSchema = createInsertSchema(operatingRooms).omit({
  id: true,
  createdAt: true,
});

export const insertSurgicalCaseSchema = createInsertSchema(surgicalCases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSurgicalTeamSchema = createInsertSchema(surgicalTeams).omit({
  id: true,
  createdAt: true,
});

export const insertBlockchainLogSchema = createInsertSchema(blockchainLogs).omit({
  id: true,
  timestamp: true,
});

export const insertAuditTrailSchema = createInsertSchema(auditTrail).omit({
  id: true,
  timestamp: true,
});

// Additional schemas for new tables
export const insertSessionSchema = createInsertSchema(sessions).omit({
  createdAt: true,
});

export const insertPatientMedicalHistorySchema = createInsertSchema(patientMedicalHistory).omit({
  id: true,
  createdAt: true,
});

// Types
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type PatientMedicalHistory = typeof patientMedicalHistory.$inferSelect;
export type InsertPatientMedicalHistory = z.infer<typeof insertPatientMedicalHistorySchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertOperatingRoom = z.infer<typeof insertOperatingRoomSchema>;
export type OperatingRoom = typeof operatingRooms.$inferSelect;

export type InsertSurgicalCase = z.infer<typeof insertSurgicalCaseSchema>;
export type SurgicalCase = typeof surgicalCases.$inferSelect;

export type InsertSurgicalTeam = z.infer<typeof insertSurgicalTeamSchema>;
export type SurgicalTeam = typeof surgicalTeams.$inferSelect;

export type InsertBlockchainLog = z.infer<typeof insertBlockchainLogSchema>;
export type BlockchainLog = typeof blockchainLogs.$inferSelect;

export type InsertAuditTrail = z.infer<typeof insertAuditTrailSchema>;
export type AuditTrail = typeof auditTrail.$inferSelect;

// Extended types for API responses
export type SurgicalCaseWithDetails = SurgicalCase & {
  surgeon: User;
  operatingRoom?: OperatingRoom;
  team: (SurgicalTeam & { user: User })[];
};

export type OperatingRoomWithCase = OperatingRoom & {
  currentCase?: SurgicalCaseWithDetails;
};
