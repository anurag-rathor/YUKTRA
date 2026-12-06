import { z } from "zod";
import prisma from "../config/prisma.js";

const skillIdsSchema = z.array(z.string().uuid());
const projectInclude = {
  owner: { select: { id: true, name: true } },
  skills: { include: { skill: true } },
  members: { include: { user: { select: { id: true, name: true } } } },
  _count: { select: { members: true, applications: true } },
};

function formatProject(project) {
  const { skills, _count, ...details } = project;
  return {
    ...details,
    skills: skills.map(({ skill }) => skill),
    currentMembers: _count?.members,
    applicationsCount: _count?.applications,
  };
}

function getPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export const createProject = async (req, res) => {
  try {
    const schema = z.object({
      title: z.string().trim().min(3).max(100),
      description: z.string().trim().min(10).max(4000),
      visibility: z.enum(["PUBLIC", "PRIVATE"]).optional(),
      status: z.enum(["IDEA", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]).optional(),
      maxMembers: z.number().int().positive().max(100).optional(),
      skillIds: skillIdsSchema.optional().default([]),
    });
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: "Invalid project details" });
    }

    const { skillIds, ...projectData } = result.data;
    const project = await prisma.project.create({
      data: {
        ...projectData,
        ownerId: req.user.id,
        skills: { create: [...new Set(skillIds)].map((skillId) => ({ skillId })) },
        members: { create: { userId: req.user.id, role: "OWNER" } },
      },
      include: projectInclude,
    });
    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: formatProject(project),
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(error.code === "P2003" ? 400 : 500).json({
      success: false,
      message: error.code === "P2003" ? "One or more selected skills do not exist" : "Internal server error",
    });
  }
};

export const getProjects = async (req, res) => {
  try {
    const schema = z.object({
      q: z.string().trim().max(100).optional(),
      status: z.enum(["IDEA", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]).optional(),
      skillId: z.string().uuid().optional(),
    });
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid project filters" });
    }

    const { q, status, skillId } = parsed.data;
    const { page, limit, skip } = getPagination(req.query);
    const where = {
      AND: [
        req.user
          ? { OR: [{ visibility: "PUBLIC" }, { ownerId: req.user.id }] }
          : { visibility: "PUBLIC" },
        ...(q ? [{ OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }] : []),
        ...(status ? [{ status }] : []),
        ...(skillId ? [{ skills: { some: { skillId } } }] : []),
      ],
    };

    const [projects, total] = await prisma.$transaction([
      prisma.project.findMany({
        where,
        include: projectInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.project.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        items: projects.map(formatProject),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: projectInclude,
    });
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (project.visibility === "PRIVATE" && project.ownerId !== req.user?.id) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    return res.status(200).json({ success: true, data: formatProject(project) });
  } catch (error) {
    console.error("Get project error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateProject = async (req, res) => {
  try {
    const schema = z.object({
      title: z.string().trim().min(3).max(100).optional(),
      description: z.string().trim().min(10).max(4000).optional(),
      visibility: z.enum(["PUBLIC", "PRIVATE"]).optional(),
      status: z.enum(["IDEA", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]).optional(),
      maxMembers: z.number().int().positive().max(100).nullable().optional(),
      skillIds: skillIdsSchema.optional(),
    }).refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required",
    });
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: "Invalid project details" });
    }

    const existing = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (existing.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the project owner can update it" });
    }

    const { skillIds, ...data } = result.data;
    if (skillIds !== undefined) {
      data.skills = {
        deleteMany: {},
        create: [...new Set(skillIds)].map((skillId) => ({ skillId })),
      };
    }
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data,
      include: projectInclude,
    });
    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: formatProject(project),
    });
  } catch (error) {
    console.error("Update project error:", error);
    return res.status(error.code === "P2003" ? 400 : 500).json({
      success: false,
      message: error.code === "P2003" ? "One or more selected skills do not exist" : "Internal server error",
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (project.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the project owner can delete it" });
    }

    await prisma.project.delete({ where: { id: req.params.id } });
    return res.status(200).json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    console.error("Delete project error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
