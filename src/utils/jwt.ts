import jwt from "jsonwebtoken";
import { environment } from "../config";

const ACCESS_TOKEN_EXPIRES = "15m"; // Access token cepat expired
const REFRESH_TOKEN_EXPIRES = "7d"; // Refresh token lebih lama

interface TokenPayload {
  id: number;
  role: string;
  name?: string;
}

export function generateAccessToken(payload: TokenPayload) {
  return jwt.sign(payload, environment.JWT_SECRET!, {
    expiresIn: ACCESS_TOKEN_EXPIRES,
  });
}

export function generateRefreshToken(payload: { id: number }) {
  return jwt.sign(payload, environment.JWT_REFRESH_SECRET!, {
    expiresIn: REFRESH_TOKEN_EXPIRES,
  });
}

export function verifyToken<T>(token: string, secret: string): T {
  return jwt.verify(token, secret) as T;
}
