import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../lib/prisma";
import { environment } from "../config";
import { errorResponse, successResponse } from "../utils/response";
import { isStrongPassword, passwordStrengthMessage } from "../utils/validator";
import axios from "axios";
import { generateRandomString } from "../utils/randomString";

// REGISTER
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, role, firstName, lastName } = req.body;

    // Validasi input
    if (!email || !password || !firstName) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    if (!isStrongPassword(password)) {
      return errorResponse(res, passwordStrengthMessage(), null, 400);
    }

    // Cek email sudah ada atau belum
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse(res, "Email already used", null, 400);
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Buat user sekaligus profile & link ke owner
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        role: role || "PERSONAL",
        status: "ACTIVE",
        profile: {
          create: { firstName, lastName },
        },
      },
      include: { profile: true, owner: true },
    });

    const owner = await prisma.owner.create({
      data: {
        userId: user.id,
        subscriptionPlan: role === "PERSONAL" || !role ? "FREE" : null,
      },
    });

    return successResponse(
      res,
      "User created",
      {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        profile: user.profile,
        owner: owner,
      },
      201
    );
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse(
      res,
      "Register failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// LOGIN
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true, owner: true },
    });

    if (!user) return errorResponse(res, "Invalid credentials", null, 400);

    const valid = await bcrypt.compare(password, user.password!);
    if (!valid) return errorResponse(res, "Invalid credentials", null, 400);

    const token = jwt.sign(
      { id: user.id, role: user.role, owner: user.owner },
      environment.JWT_SECRET!,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true, // cookie hanya bisa diakses server
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 hari
      path: "/", // akses di semua route
    });

    return successResponse(res, "Login successful", { token });
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse(
      res,
      "Login failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// LOGIN WITH GOOGLE ACCOUNT
export async function loginWithGoogle(req: Request, res: Response) {
  try {
    const { accessToken } = req.body;
    const { data } = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const { sub, email, email_verified, given_name, family_name, picture } =
      data;

    if (!email_verified)
      return errorResponse(res, "Google account is not verified!", 403);

    if (!email) return errorResponse(res, "Invalid Email", null, 400);

    // 3. Cari OAuthAccount
    let oauthAccount = await prisma.oAuthAccount.findUnique({
      where: {
        provider_providerUserId: {
          provider: "google",
          providerUserId: sub,
        },
      },
      include: { user: true },
    });

    // 4. Kalau belum ada → buat user + owner
    if (!oauthAccount) {
      let user = await prisma.user.findUnique({ where: { email } });
      const randomPassword = generateRandomString(10);
      const hashed = await bcrypt.hash(randomPassword, 10);
      if (!user) {
        user = await prisma.user.create({
          data: {
            email,
            password: hashed, // OAuth login → password tidak dipakai
            profile: {
              create: {
                firstName: given_name || "",
                lastName: family_name || "",
                avatarUrl: picture || "",
              },
            },
          },
        });
      }

      await prisma.owner.create({
        data: { userId: user.id, subscriptionPlan: "FREE" },
      });

      oauthAccount = await prisma.oAuthAccount.create({
        data: {
          userId: user.id,
          provider: "google",
          providerUserId: sub,
          accessToken: accessToken,
        },
        include: { user: true },
      });
    }

    const user = oauthAccount.user;

    const owner = await prisma.owner.findFirst({
      where: { userId: oauthAccount.userId },
    });

    // 5. Generate JWT internal
    const token = jwt.sign(
      { id: user.id, role: user.role, owner: owner },
      environment.JWT_SECRET!,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true, // cookie hanya bisa diakses server
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 hari
      path: "/", // akses di semua route
    });

    return res.json({ token });
  } catch (error) {
    console.error("Google login error:", error);
    return errorResponse(
      res,
      "Google login error",
      error instanceof Error ? error.message : error,
      500
    );
  }
}

// LOGOUT
export const logout = async (req: Request, res: Response) => {
  try {
    // Hapus cookie
    res.cookie("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      expires: new Date(0), // set expired
      path: "/",
    });

    return successResponse(res, "Logout successful");
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse(
      res,
      "Login failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// REFRESH TOKEN
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) return errorResponse(res, "Token is required", null, 400);

    jwt.verify(
      token,
      environment.JWT_REFRESH_SECRET!,
      (err: any, decoded: any) => {
        if (err) return errorResponse(res, "Invalid refresh token", null, 401);

        const payload = decoded as {
          id: number;
          role: string;
          owner: { id: number; userId: number; companyName: string | null };
        };
        const newToken = jwt.sign(
          { id: payload.id, role: payload.role },
          environment.JWT_SECRET!,
          { expiresIn: "1d" }
        );

        return successResponse(res, "Token refreshed", { token: newToken });
      }
    );
  } catch (error) {
    console.error("Refresh token error:", error);
    return errorResponse(
      res,
      "Refresh token failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return errorResponse(res, "Email is required", null, 400);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return errorResponse(res, "User not found", null, 404);

    // generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const expire = new Date(Date.now() + 60 * 60 * 1000); // token valid 1 jam

    // simpan record baru (biar lebih aman dibanding overwrite)
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt: expire,
      },
    });

    // TODO: kirim email beneran ke user
    const resetUrl = `${environment.FRONTEND_URL}/reset-password?token=${resetToken}`;
    console.log(`Reset password link for ${email}: ${resetUrl}`);

    return successResponse(
      res,
      "Password reset token generated, please check your email",
      null
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return errorResponse(
      res,
      "Forgot password failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// RESET PASSWORD
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return errorResponse(res, "Token and new password required", null, 400);
    }

    // cari token valid
    const resetRecord = await prisma.passwordReset.findFirst({
      where: { token, expiresAt: { gte: new Date() } },
    });

    if (!resetRecord) {
      return errorResponse(res, "Invalid or expired token", null, 400);
    }

    // hash password baru
    const hashed = await bcrypt.hash(newPassword, 10);

    // update password user
    await prisma.user.update({
      where: { id: resetRecord.userId },
      data: { password: hashed },
    });

    // hapus token setelah dipakai
    await prisma.passwordReset.delete({
      where: { id: resetRecord.id },
    });

    return successResponse(res, "Password reset successful", null);
  } catch (error) {
    console.error("Reset password error:", error);
    return errorResponse(
      res,
      "Reset password failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};
