import { Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/response";
import { prisma } from "../lib/prisma";
import { AuthPayload } from "../types/payload";
import { JwtPayload } from "jsonwebtoken";

export const getMeStaffs = async (req: Request, res: Response) => {
  try {
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [staffs, total] = await Promise.all([
      prisma.staffs.findMany({
        skip,
        take: limit,
        where: { ownerId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.staffs.count(),
    ]);

    return successResponse(res, "Staffs me fetched", {
      staffs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getMeStaffs error:", error);
    return errorResponse(
      res,
      "Error fetching staffs",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const getStaffById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const staff = await prisma.staffs.findUnique({
      where: { id: Number(id) },
    });

    if (!staff) return errorResponse(res, "Staff not found", null, 404);

    return successResponse(res, "Staff fetched", staff);
  } catch (error) {
    console.error("getStaffById error:", error);
    return errorResponse(
      res,
      "Error fetching staff",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const createStaff = async (req: Request, res: Response) => {
  try {
    const {
      title,
      province,
      city,
      district,
      postalCode,
      completeAddress,
      latitude,
      longitude,
    } = req.body;
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }

    // Validasi input
    if (
      !title ||
      !province ||
      !city ||
      !district ||
      !postalCode ||
      !completeAddress ||
      !latitude ||
      !longitude
    ) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    // Cek sudah ada atau belum
    const existing = await prisma.address.findFirst({
      where: { ownerId: ownerId, title },
    });
    if (existing) {
      return errorResponse(res, "Address already used", null, 400);
    }

    // Register address
    const address = await prisma.address.create({
      data: {
        ownerId,
        title,
        province,
        city,
        district,
        postalCode,
        completeAddress,
        latitude,
        longitude,
      },
    });

    return successResponse(res, "Address created", address, 201);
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
