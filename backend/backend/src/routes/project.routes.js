
import express from "express";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";
import {
  applyToProject,
  getProjectApplications,
} from "../controllers/application.controller.js";

import { optionalAuth, protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Create Project
router.post("/", protect, createProject);

// Get All Projects
router.get("/", optionalAuth, getProjects);

router.post("/:projectId/applications", protect, applyToProject);
router.get("/:projectId/applications", protect, getProjectApplications);

// Get Project By ID
router.get("/:id", optionalAuth, getProjectById);

// Update Project
router.patch("/:id", protect, updateProject);

// Delete Project
router.delete("/:id", protect, deleteProject);

export default router;