
import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import jwt from "jsonwebtoken";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function createSession(user, res) {
  const accessToken = jwt.sign(
    { userId: user.id },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { userId: user.id, tokenType: "refresh" },
    `${process.env.ACCESS_TOKEN_SECRET}:refresh`,
    { expiresIn: "7d" }
  );

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return {
    accessToken,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

export const registerUser = async (req, res) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => issue.message),
      });
    }

    const { name, email, password } = result.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create new user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        profile: { create: {} },
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    const session = createSession(user, res);
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: session,
    });
  } catch (error) {
    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// User Login Controller
export const loginUser = async (req, res) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => issue.message),
      });
    }

    const { email, password } = result.data;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password using passwordHash
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const session = createSession(user, res);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: session,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// User Logout Controller
export const logoutUser = async (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
  });
  return res.status(200).json({
    success: true,
    message: "Logout successful. Please clear your access token.",
  });
};

export const refreshUserSession = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "Refresh token is required" });
    }

    const decoded = jwt.verify(token, `${process.env.ACCESS_TOKEN_SECRET}:refresh`);
    if (decoded.tokenType !== "refresh" || typeof decoded.userId !== "string") {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Session refreshed",
      data: createSession(user, res),
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
    }
    console.error("Refresh session error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
