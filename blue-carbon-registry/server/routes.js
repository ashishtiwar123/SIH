const { createServer } = require("http");
const { setupAuth, isAuthenticated } = require("./auth");
const { z } = require("zod");
const { getDatabase } = require("./db");
const { v4: uuidv4 } = require("uuid");
const { ObjectId } = require("mongodb");

// Validation schemas
const insertProjectSchema = z.object({
  title: z.string(),
  description: z.string(),
  projectType: z.enum(["mangrove", "seagrass", "salt_marsh", "coral_reef"]),
  location: z.string(),
  area: z.number(),
  estimatedCredits: z.number(),
  documents: z.array(z.string()).optional(),
  submitterId: z.string(),
  status: z.string().optional(),
});

const insertAuditRecordSchema = z.object({
  projectId: z.string(),
  auditorId: z.string(),
  status: z.enum(["pending", "in_progress", "completed", "revision_required"]).optional(),
  findings: z.string().optional(),
  recommendations: z.string().optional(),
  verifiedCredits: z.number().optional(),
  rating: z.number().min(1).max(5).optional(),
  reportUrl: z.string().optional(),
});

async function registerRoutes(app) {
  await setupAuth(app);

  // -----------------------
  // Auth routes
  // -----------------------
  app.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const userId = new ObjectId(req.user._id);
      const user = await db.collection("users").findOne({ _id: userId });
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // -----------------------
  // Project routes
  // -----------------------
  app.get("/api/projects", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const userId = new ObjectId(req.user._id);
      const user = await db.collection("users").findOne({ _id: userId });

      if (!user) return res.status(404).json({ message: "User not found" });

      let projects;
      if (user.role === "auditor") {
        projects = await db.collection("projects").find({ status: "submitted" }).toArray();
      } else {
        projects = await db.collection("projects").find({ submitterId: user._id.toString() }).toArray();
      }

      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const userId = new ObjectId(req.user._id);
      const user = await db.collection("users").findOne({ _id: userId });

      if (!user || user.role !== "ngo") return res.status(403).json({ message: "Only NGOs can create projects" });

      const projectData = insertProjectSchema.parse({
        ...req.body,
        submitterId: user._id.toString(),
        status: "submitted",
      });

      const project = { ...projectData, _id: uuidv4() };
      await db.collection("projects").insertOne(project);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.get("/api/projects/:id", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const project = await db.collection("projects").findOne({ _id: req.params.id });
      if (!project) return res.status(404).json({ message: "Project not found" });
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.patch("/api/projects/:id/status", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const userId = new ObjectId(req.user._id);
      const user = await db.collection("users").findOne({ _id: userId });

      if (!user || user.role !== "auditor") return res.status(403).json({ message: "Only auditors can update project status" });

      const { status } = req.body;
      const project = await db.collection("projects").findOneAndUpdate(
        { _id: req.params.id },
        { $set: { status, auditorId: user._id.toString() } },
        { returnDocument: "after" }
      );

      res.json(project.value);
    } catch (error) {
      console.error("Error updating project status:", error);
      res.status(500).json({ message: "Failed to update project status" });
    }
  });

  // -----------------------
  // Audit routes
  // -----------------------
  app.post("/api/audit-records", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const userId = new ObjectId(req.user._id);
      const user = await db.collection("users").findOne({ _id: userId });

      if (!user || user.role !== "auditor") return res.status(403).json({ message: "Only auditors can create audit records" });

      const auditData = insertAuditRecordSchema.parse({ ...req.body, auditorId: user._id.toString() });
      const auditRecord = { ...auditData, _id: uuidv4() };
      await db.collection("auditRecords").insertOne(auditRecord);

      res.status(201).json(auditRecord);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid audit data", errors: error.errors });
      }
      console.error("Error creating audit record:", error);
      res.status(500).json({ message: "Failed to create audit record" });
    }
  });

  app.get("/api/audit-records/project/:projectId", isAuthenticated, async (req, res) => {
    try {
      const db = getDatabase();
      const auditRecords = await db
        .collection("auditRecords")
        .find({ projectId: req.params.projectId })
        .toArray();
      res.json(auditRecords);
    } catch (error) {
      console.error("Error fetching audit records:", error);
      res.status(500).json({ message: "Failed to fetch audit records" });
    }
  });

  // -----------------------
  // Statistics routes
  // -----------------------
  app.get("/api/stats/global", async (req, res) => {
    try {
      const db = getDatabase();
      const totalProjects = await db.collection("projects").countDocuments();
      const totalCredits = await db
        .collection("projects")
        .aggregate([{ $group: { _id: null, total: { $sum: "$estimatedCredits" } } }])
        .toArray();

      res.json({ totalProjects, totalCredits: totalCredits[0]?.total || 0 });
    } catch (error) {
      console.error("Error fetching global stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

module.exports = { registerRoutes };
