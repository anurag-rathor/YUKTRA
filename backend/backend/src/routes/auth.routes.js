import express from "express";
import rateLimit from "express-rate-limit";

import {
  registerUser,
  loginUser,
  logoutUser,
  refreshUserSession,
} from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many sign-in or registration attempts. Please wait 15 minutes and try again.",
    });
  },
});

// User Registration
router.post("/register", authLimiter, registerUser);

// User Login
router.post("/login", authLimiter, loginUser);

router.post("/refresh", refreshUserSession);

// User Logout
router.post("/logout", protect, logoutUser);

export default router;