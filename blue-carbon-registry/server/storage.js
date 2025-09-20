// storage.js
const { getDatabase } = require("./db");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcrypt");

class DatabaseStorage {
  constructor() {
    this.db = null;
  }

  initializeDatabase() {
    if (!this.db) {
      this.db = getDatabase();
    }
  }

  // -------------------------------
  // User operations
  // -------------------------------
  async getUser(id) {
    this.initializeDatabase();
    return this.db.collection("users").findOne({ _id: new ObjectId(id) });
  }

  async findUserByEmail(email) {
    this.initializeDatabase();
    return this.db.collection("users").findOne({ email });
  }

  async findUserById(id) {
    this.initializeDatabase();
    return this.db.collection("users").findOne({ _id: new ObjectId(id) });
  }

  async createUser({ email, password, firstName, lastName, role }) {
    this.initializeDatabase();

    const existing = await this.findUserByEmail(email);
    if (existing) throw new Error("User already exists");

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    const newUser = {
      email,
      password: hashedPassword,
      firstName: firstName || "",
      lastName: lastName || "",
      role: role || "ngo",
      createdAt: now,
      updatedAt: now,
    };

    const result = await this.db.collection("users").insertOne(newUser);
    return { ...newUser, _id: result.insertedId };
  }

  async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password);
  }

  async ensureDefaultUsers() {
    // Creates default auditor/NGO if not exist
    const defaults = [
      {
        email: "auditor@example.com",
        password: "auditor123",
        firstName: "Auditor",
        lastName: "One",
        role: "auditor",
      },
      {
        email: "ngo@example.com",
        password: "ngo123",
        firstName: "NGO",
        lastName: "One",
        role: "ngo",
      },
    ];

    for (const user of defaults) {
      const existing = await this.findUserByEmail(user.email);
      if (!existing) {
        await this.createUser(user);
        console.log(`✅ Default user created: ${user.email}`);
      }
    }
  }

  // -------------------------------
  // Project operations
  // -------------------------------
  async createProject(project) {
    this.initializeDatabase();
    const now = new Date();
    const newProject = {
      ...project,
      _id: new ObjectId(),
      createdAt: now,
      updatedAt: now,
      submissionDate: project.status === "submitted" ? now : null,
    };
    await this.db.collection("projects").insertOne(newProject);
    return newProject;
  }

  async getProject(id) {
    this.initializeDatabase();
    const project = await this.db
      .collection("projects")
      .aggregate([
        { $match: { _id: new ObjectId(id) } },
        {
          $lookup: {
            from: "users",
            localField: "submitterId",
            foreignField: "_id",
            as: "submitter",
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "auditorId",
            foreignField: "_id",
            as: "auditor",
          },
        },
        {
          $addFields: {
            submitter: { $arrayElemAt: ["$submitter", 0] },
            auditor: { $arrayElemAt: ["$auditor", 0] },
          },
        },
      ])
      .toArray();

    return project[0] || null;
  }

  async getProjectsBySubmitter(submitterId) {
    this.initializeDatabase();
    return this.db
      .collection("projects")
      .find({ submitterId: new ObjectId(submitterId) })
      .sort({ createdAt: -1 })
      .toArray();
  }

  async getProjectsByAuditor(auditorId) {
    this.initializeDatabase();
    return this.db
      .collection("projects")
      .find({ auditorId: new ObjectId(auditorId) })
      .sort({ createdAt: -1 })
      .toArray();
  }

  async getPendingProjects() {
    this.initializeDatabase();
    return this.db
      .collection("projects")
      .aggregate([
        { $match: { status: { $in: ["submitted", "under_review"] } } },
        {
          $lookup: {
            from: "users",
            localField: "submitterId",
            foreignField: "_id",
            as: "submitter",
          },
        },
        {
          $addFields: {
            submitter: { $arrayElemAt: ["$submitter", 0] },
          },
        },
        { $sort: { submissionDate: -1, updatedAt: -1 } },
      ])
      .toArray();
  }

  async updateProjectStatus(id, status, auditorId) {
    this.initializeDatabase();
    const now = new Date();
    const updateData = { status, updatedAt: now };
    if (auditorId) updateData.auditorId = new ObjectId(auditorId);

    if (status === "submitted") updateData.submissionDate = now;
    if (status === "under_review") updateData.reviewDate = now;
    if (status === "completed") updateData.completionDate = now;

    const result = await this.db.collection("projects").findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    return result.value;
  }

  // -------------------------------
  // Audit operations
  // -------------------------------
  async createAuditRecord(record) {
    this.initializeDatabase();
    const now = new Date();
    const newRecord = { ...record, _id: new ObjectId(), createdAt: now, updatedAt: now };
    await this.db.collection("auditRecords").insertOne(newRecord);
    return newRecord;
  }

  async getAuditRecordsByProject(projectId) {
    this.initializeDatabase();
    return this.db
      .collection("auditRecords")
      .find({ projectId: new ObjectId(projectId) })
      .sort({ createdAt: -1 })
      .toArray();
  }

  async getAuditRecordsByAuditor(auditorId) {
    this.initializeDatabase();
    return this.db
      .collection("auditRecords")
      .find({ auditorId: new ObjectId(auditorId) })
      .sort({ createdAt: -1 })
      .toArray();
  }

  // -------------------------------
  // Statistics
  // -------------------------------
  async getProjectStats() {
    this.initializeDatabase();
    const totalProjects = await this.db.collection("projects").countDocuments();
    return {
      totalProjects,
      totalCredits: 2500000,
      activeProjects: 147,
      pendingReviews: 12,
    };
  }

  async getAuditorStats(auditorId) {
    this.initializeDatabase();
    const pendingReviews = await this.db.collection("projects").countDocuments({
      auditorId: new ObjectId(auditorId),
      status: "under_review",
    });
    const completedAudits = await this.db.collection("auditRecords").countDocuments({
      auditorId: new ObjectId(auditorId),
      status: "completed",
    });
    return {
      pendingReviews,
      completedAudits,
      creditsVerified: 2100000,
      averageRating: 4.9,
    };
  }

  async getNGOStats(ngoId) {
    this.initializeDatabase();
    const activeProjects = await this.db.collection("projects").countDocuments({
      submitterId: new ObjectId(ngoId),
      status: "approved",
    });
    const underReview = await this.db.collection("projects").countDocuments({
      submitterId: new ObjectId(ngoId),
      status: "under_review",
    });
    return {
      activeProjects,
      creditsEarned: 156000,
      underReview,
      successRate: 94,
    };
  }
}

const storage = new DatabaseStorage();
module.exports = { storage };
