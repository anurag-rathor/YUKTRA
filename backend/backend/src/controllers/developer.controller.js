import { z } from "zod";
import prisma from "../config/prisma.js";
import { formatUser } from "../utils/user.js";

const profileInclude = {
  profile: true,
  skills: { include: { skill: true } },
};

function getPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export const getDevelopers = async (req, res) => {
  try {
    const querySchema = z.object({
      q: z.string().trim().max(100).optional(),
      skillId: z.string().uuid().optional(),
      availability: z.enum(["OPEN_TO_COLLABORATION", "BUSY", "NOT_AVAILABLE"]).optional(),
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid developer filters" });
    }

    const { q, skillId, availability } = parsed.data;
    const { page, limit, skip } = getPagination(req.query);
    const where = {
      ...(q ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { profile: { is: { bio: { contains: q, mode: "insensitive" } } } },
        ],
      } : {}),
      ...(availability ? { profile: { is: { availability } } } : {}),
      ...(skillId ? { skills: { some: { skillId } } } : {}),
    };

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        include: profileInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        items: users.map(formatUser),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    console.error("Get developers error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getDeveloperById = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: profileInclude,
    });
    if (!user) {
      return res.status(404).json({ success: false, message: "Developer not found" });
    }

    return res.status(200).json({ success: true, data: formatUser(user) });
  } catch (error) {
    console.error("Get developer error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
