import express from "express";
import { getDeveloperById, getDevelopers } from "../controllers/developer.controller.js";

const router = express.Router();

router.get("/", getDevelopers);
router.get("/:id", getDeveloperById);

export default router;
