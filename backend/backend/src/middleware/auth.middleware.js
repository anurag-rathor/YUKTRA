
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Access token is required" });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.slice(7), process.env.ACCESS_TOKEN_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired access token" });
  }
  if (typeof decoded.userId !== "string") {
    return res.status(401).json({ success: false, message: "Invalid access token" });
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, name: true, email: true },
  });
  if (!user) {
    return res.status(401).json({ success: false, message: "User not found" });
  }
  req.user = user;
  return next();
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Invalid authorization header" });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.slice(7), process.env.ACCESS_TOKEN_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired access token" });
  }
  if (typeof decoded.userId !== "string") {
    return res.status(401).json({ success: false, message: "Invalid access token" });
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, name: true, email: true },
  });
  if (!user) {
    return res.status(401).json({ success: false, message: "User not found" });
  }
  req.user = user;
  return next();
};
