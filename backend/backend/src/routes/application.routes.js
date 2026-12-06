import express from "express";

import {
  getMyApplications,
  reviewApplication,
} from "../controllers/application.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/my", protect, getMyApplications);
router.patch("/:id", protect, reviewApplication);

export default router;