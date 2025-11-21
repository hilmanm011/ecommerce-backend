import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { errorResponse, successResponse } from "../utils/response";
import { isStrongPassword, passwordStrengthMessage } from "../utils/validator";
import { handleUpgrade } from "../services/subscription.service";

// GET ME
export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true, owner: true },
    });

    if (!user) return errorResponse(res, "User not found", null, 404);

    return successResponse(res, "Profile fetched", user);
  } catch (error) {
    console.error("GetMe error:", error);
    return errorResponse(
      res,
      "Get profile failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPDATE ME
export const updateMe = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { firstName, lastName, phone, address, avatarUrl } = req.body;

    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: { firstName, lastName, phone, address, avatarUrl },
      create: { userId, firstName, lastName, phone, address, avatarUrl },
    });

    return successResponse(res, "Profile updated", profile);
  } catch (error) {
    console.error("UpdateMe error:", error);
    return errorResponse(
      res,
      "Update profile failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPDATE ME PASSWORD
export const updatePassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return errorResponse(
        res,
        "Current and new password are required",
        null,
        400
      );
    }

    if (!isStrongPassword(newPassword)) {
      return errorResponse(res, passwordStrengthMessage(), null, 400);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return errorResponse(res, "User not found", null, 404);

    const isMatch = await bcrypt.compare(currentPassword, user.password!);
    if (!isMatch)
      return errorResponse(res, "Current password is incorrect", null, 400);

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    return successResponse(res, "Password updated successfully", null);
  } catch (error) {
    console.error("Update password error:", error);
    return errorResponse(
      res,
      "Update password failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPGRADE ME
export const upgradeMe = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { subscriptionId, paymentReference } = req.body;

    if (!subscriptionId || !paymentReference)
      return errorResponse(
        res,
        "subscriptionId and paymentReference are required",
        null,
        400
      );

    const result = await handleUpgrade(
      userId,
      subscriptionId,
      paymentReference
    );
    return successResponse(res, "Subscription upgraded successfully", result);
  } catch (error: any) {
    return errorResponse(res, "Upgrade failed", error.message, 500);
  }
};

// GET ALL USERS (with optional pagination)
export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { profile: true },
      }),
      prisma.user.count(),
    ]);

    return successResponse(res, "Users fetched", {
      users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GetUsers error:", error);
    return errorResponse(
      res,
      "Error fetching users",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// GET USER BY ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: { profile: true },
    });

    if (!user) return errorResponse(res, "User not found", null, 404);

    return successResponse(res, "User fetched", user);
  } catch (error) {
    console.error("GetUserById error:", error);
    return errorResponse(
      res,
      "Error fetching user",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPDATE USER
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { email, role, status, profile } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        email,
        role,
        status,
        profile: profile
          ? {
              update: {
                firstName: profile.firstName,
                lastName: profile.lastName,
                phone: profile.phone,
                address: profile.address,
                avatarUrl: profile.avatarUrl,
              },
            }
          : undefined,
      },
      include: { profile: true },
    });

    return successResponse(res, "User updated", updatedUser);
  } catch (error) {
    console.error("UpdateUser error:", error);
    return errorResponse(
      res,
      "Error updating user",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPDATE USER STATUS
export const updateUserStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE", "SUSPENDED"].includes(status)) {
      return errorResponse(
        res,
        "Invalid status. Must be one of ACTIVE, INACTIVE, SUSPENDED",
        null,
        400
      );
    }

    const user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) return errorResponse(res, "User not found", null, 404);

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: { status },
      include: { profile: true },
    });

    return successResponse(res, "User status updated", updatedUser);
  } catch (error) {
    console.error("Update user status error:", error);
    return errorResponse(
      res,
      "Failed to update user status",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// DELETE USER
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.userProfile.deleteMany({ where: { userId: Number(id) } });
    await prisma.user.delete({ where: { id: Number(id) } });

    return successResponse(res, "User deleted successfully");
  } catch (error) {
    console.error("DeleteUser error:", error);
    return errorResponse(
      res,
      "Error deleting user",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// UPGRADE USER
export const upgradeUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const { subscriptionId, paymentReference } = req.body;

    if (!subscriptionId || !paymentReference)
      return errorResponse(
        res,
        "subscriptionId and paymentReference are required",
        null,
        400
      );

    const result = await handleUpgrade(
      userId,
      subscriptionId,
      paymentReference
    );
    return successResponse(res, "Subscription upgraded successfully", result);
  } catch (error: any) {
    return errorResponse(res, "Upgrade failed", error.message, 500);
  }
};
