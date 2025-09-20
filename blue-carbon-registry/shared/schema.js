
const { sql } = require('drizzle-orm');
const {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} = require("drizzle-orm/pg-core");
const { createInsertSchema } = require("drizzle-zod");
const { z } = require("zod");
const { relations } = require("drizzle-orm");

// Session storage table - mandatory for Replit Auth
const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["auditor", "ngo"] }).notNull().default("ngo"),
  organizationName: varchar("organization_name"),
  certificationLevel: varchar("certification_level"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  projectType: varchar("project_type", { 
    enum: ["mangrove", "seagrass", "salt_marsh", "coral_reef"] 
  }).notNull(),
  location: varchar("location").notNull(),
  expectedCredits: decimal("expected_credits", { precision: 10, scale: 2 }),
  actualCredits: decimal("actual_credits", { precision: 10, scale: 2 }),
  status: varchar("status", { 
    enum: ["draft", "submitted", "under_review", "approved", "rejected", "completed"] 
  }).notNull().default("draft"),
  submitterId: varchar("submitter_id").notNull().references(() => users.id),
  auditorId: varchar("auditor_id").references(() => users.id),
  submissionDate: timestamp("submission_date"),
  reviewDate: timestamp("review_date"),
  completionDate: timestamp("completion_date"),
  priority: varchar("priority", { enum: ["low", "standard", "high"] }).default("standard"),
  revenue: decimal("revenue", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audit records table
const auditRecords = pgTable("audit_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  auditorId: varchar("auditor_id").notNull().references(() => users.id),
  status: varchar("status", { 
    enum: ["pending", "in_progress", "completed", "revision_required"] 
  }).notNull().default("pending"),
  findings: text("findings"),
  recommendations: text("recommendations"),
  verifiedCredits: decimal("verified_credits", { precision: 10, scale: 2 }),
  rating: integer("rating"), // 1-5 scale
  reportUrl: varchar("report_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
const usersRelations = relations(users, ({ many }) => ({
  submittedProjects: many(projects, { relationName: "submitter" }),
  auditedProjects: many(projects, { relationName: "auditor" }),
  auditRecords: many(auditRecords),
}));

const projectsRelations = relations(projects, ({ one, many }) => ({
  submitter: one(users, {
    fields: [projects.submitterId],
    references: [users.id],
    relationName: "submitter",
  }),
  auditor: one(users, {
    fields: [projects.auditorId],
    references: [users.id],
    relationName: "auditor",
  }),
  auditRecords: many(auditRecords),
}));

const auditRecordsRelations = relations(auditRecords, ({ one }) => ({
  project: one(projects, {
    fields: [auditRecords.projectId],
    references: [projects.id],
  }),
  auditor: one(users, {
    fields: [auditRecords.auditorId],
    references: [users.id],
  }),
}));

// Schemas for validation
const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submissionDate: true,
  reviewDate: true,
  completionDate: true,
});

const insertAuditRecordSchema = createInsertSchema(auditRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

module.exports = {
  sessions,
  users,
  projects,
  auditRecords,
  usersRelations,
  projectsRelations,
  auditRecordsRelations,
  insertUserSchema,
  upsertUserSchema,
  insertProjectSchema,
  insertAuditRecordSchema,
};
