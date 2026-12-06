import { z } from "zod";
import prisma from "../config/prisma.js";

export const applyToProject = async (req, res) => {
  try {
    const schema = z.object({
      projectId: z.string().uuid().optional(),
      message: z.string().trim().max(1000).optional(),
    });
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: "Invalid application data" });
    }

    const projectId = req.params.projectId || result.data.projectId;
    if (!projectId || !z.string().uuid().safeParse(projectId).success) {
      return res.status(400).json({ success: false, message: "A valid project ID is required" });
    }
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, ownerId: true, visibility: true, status: true },
    });
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (project.ownerId === req.user.id) {
      return res.status(400).json({ success: false, message: "You cannot apply to your own project" });
    }
    if (project.visibility !== "PUBLIC") {
      return res.status(403).json({ success: false, message: "Cannot apply to a private project" });
    }
    if (project.status === "COMPLETED" || project.status === "ARCHIVED") {
      return res.status(400).json({ success: false, message: "This project is not accepting applications" });
    }

    const application = await prisma.application.create({
      data: { projectId, userId: req.user.id, message: result.data.message },
    });
    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ success: false, message: "You have already applied to this project" });
    }
    console.error("Apply to project error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: { userId: req.user.id },
      include: {
        project: {
          select: { id: true, title: true, description: true, status: true, visibility: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ success: true, data: { items: applications } });
  } catch (error) {
    console.error("Get my applications error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProjectApplications = async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.projectId },
      select: { ownerId: true },
    });
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (project.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the project owner can view applications" });
    }

    const applications = await prisma.application.findMany({
      where: { projectId: req.params.projectId },
      include: {
        user: { select: { id: true, name: true, email: true, profile: { select: { avatarUrl: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ success: true, data: { items: applications } });
  } catch (error) {
    console.error("Get project applications error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const reviewApplication = async (req, res) => {
  try {
    const result = z.object({
      status: z.enum(["ACCEPTED", "REJECTED"]),
    }).safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: "Status must be ACCEPTED or REJECTED" });
    }

    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { project: true },
    });
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    if (application.project.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the project owner can review applications" });
    }
    if (application.status !== "PENDING") {
      return res.status(409).json({ success: false, message: "This application has already been reviewed" });
    }

    const updated = await prisma.$transaction(async (transaction) => {
      if (result.data.status === "ACCEPTED") {
        const memberCount = await transaction.projectMember.count({
          where: { projectId: application.projectId },
        });
        if (application.project.maxMembers && memberCount >= application.project.maxMembers) {
          const error = new Error("Project team has reached its maximum size");
          error.statusCode = 409;
          throw error;
        }
        await transaction.projectMember.upsert({
          where: {
            projectId_userId: {
              projectId: application.projectId,
              userId: application.userId,
            },
          },
          update: {},
          create: {
            projectId: application.projectId,
            userId: application.userId,
            role: "MEMBER",
          },
        });
      }

      return transaction.application.update({
        where: { id: application.id },
        data: { status: result.data.status },
        include: { user: { select: { id: true, name: true } } },
      });
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({ success: false, message: error.message });
    }
    console.error("Review application error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
