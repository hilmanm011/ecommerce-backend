import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { environment } from "../config";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Ambil token dari Authorization header
  let token = req.headers["authorization"]?.split(" ")[1];

  // Kalau tidak ada di header, coba ambil dari cookie
  if (!token && req.headers.cookie) {
    const match = req.headers.cookie.match(/token=([^;]+)/);
    if (match) token = match[1];
  }

  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, environment.JWT_SECRET!);
    (req as any).user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const adminMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (
    (req as any).user.role !== "SUPERADMIN" &&
    (req as any).user.role !== "ADMIN"
  ) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};
