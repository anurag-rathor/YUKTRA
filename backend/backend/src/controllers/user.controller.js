import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { formatUser } from "../utils/user.js";

const profileInclude = {
  profile: true,
  skills: { include: { skill: true } },
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: profileInclude,
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: formatUser(user, true),
    });
  } catch (error) {
    console.error("Profile error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(3).max(50).optional(),
      bio: z.string().trim().max(1000).optional(),
      location: z.string().trim().max(120).optional(),
      avatarUrl: z.string().trim().max(2048).optional(),
      githubUrl: z.string().trim().max(2048).optional(),
      linkedinUrl: z.string().trim().max(2048).optional(),
      portfolioUrl: z.string().trim().max(2048).optional(),
      availability: z.enum(["OPEN_TO_COLLABORATION", "BUSY", "NOT_AVAILABLE"]).optional(),
      skillIds: z.array(z.string().uuid()).optional(),
      skillNames: z.array(z.string().trim().min(1).max(50)).optional(),
    }).refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required",
    });

    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile details",
        errors: result.error.issues.map((issue) => issue.message),
      });
    }

    const { name, skillIds, skillNames, ...profileData } = result.data;
    await prisma.$transaction(async (transaction) => {
      if (name !== undefined) {
        await transaction.user.update({
          where: { id: req.user.id },
          data: { name },
        });
      }

      if (Object.keys(profileData).length > 0) {
        await transaction.profile.upsert({
          where: { userId: req.user.id },
          create: { userId: req.user.id, ...profileData },
          update: profileData,
        });
      }

      if (skillIds !== undefined || skillNames !== undefined) {
        let selectedSkillIds = skillIds || [];
        if (skillNames !== undefined) {
          const uniqueSkillNames = [...new Map(
            skillNames.map((skillName) => [skillName.toLowerCase(), skillName])
          ).values()];
          const existingSkills = uniqueSkillNames.length
            ? await transaction.skill.findMany({
              where: {
                OR: uniqueSkillNames.map((skillName) => ({
                  name: { equals: skillName, mode: "insensitive" },
                })),
              },
            })
            : [];
          const skillsByName = new Map(
            existingSkills.map((skill) => [skill.name.toLowerCase(), skill])
          );
          selectedSkillIds = [];

          for (const skillName of uniqueSkillNames) {
            const key = skillName.toLowerCase();
            let skill = skillsByName.get(key);
            if (!skill) {
              skill = await transaction.skill.create({ data: { name: skillName } });
              skillsByName.set(key, skill);
            }
            selectedSkillIds.push(skill.id);
          }
        }

        await transaction.userSkill.deleteMany({ where: { userId: req.user.id } });
        if (selectedSkillIds.length > 0) {
          await transaction.userSkill.createMany({
            data: [...new Set(selectedSkillIds)].map((skillId) => ({
              userId: req.user.id,
              skillId,
            })),
          });
        }
      }
    });

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: profileInclude,
    });
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: formatUser(user, true),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(error.code === "P2003" ? 400 : 500).json({
      success: false,
      message: error.code === "P2003" ? "One or more selected skills do not exist" : "Internal server error",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8),
    });
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: "Invalid password details" });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const valid = await bcrypt.compare(result.data.currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(result.data.newPassword, 12);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash },
    });
    return res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
