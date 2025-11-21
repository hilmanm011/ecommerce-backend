import { Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/response";
import { prisma } from "../lib/prisma";
import { AuthPayload } from "../types/payload";
import { JwtPayload } from "jsonwebtoken";

export const getMeAddress = async (req: Request, res: Response) => {
  try {
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [address, total] = await Promise.all([
      prisma.address.findMany({
        skip,
        take: limit,
        where: { ownerId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.address.count(),
    ]);

    return successResponse(res, "Address me fetched", {
      address,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getMeAddress error:", error);
    return errorResponse(
      res,
      "Error fetching address",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const getAddressById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const address = await prisma.address.findUnique({
      where: { id: Number(id) },
      include: { owner: true },
    });

    if (!address) return errorResponse(res, "Address not found", null, 404);

    return successResponse(res, "Address fetched", address);
  } catch (error) {
    console.error("getAddressById error:", error);
    return errorResponse(
      res,
      "Error fetching address",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const createAddress = async (req: Request, res: Response) => {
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

export const updateAddress = async (req: Request, res: Response) => {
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
    const { id } = req.params;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    if (!id) {
      return errorResponse(res, "Missing id", null, 400);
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

    const findExists = await prisma.address.findUnique({
      where: { id: Number(id) },
    });
    if (!findExists) {
      return errorResponse(res, "Not found", null, 404);
    }
    // Cek sudah ada atau belum
    if (title !== findExists.title) {
      const existing = await prisma.address.findFirst({
        where: { ownerId: ownerId, title },
      });
      if (existing) {
        return errorResponse(res, "Address title already used", null, 400);
      }
    }

    // Update address
    const address = await prisma.address.update({
      where: { id: Number(id) },
      data: {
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

    return successResponse(res, "Address updated", address, 200);
  } catch (error) {
    console.error("Address update error:", error);
    return errorResponse(
      res,
      "Address update failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const deleteAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    if (!id) {
      return errorResponse(res, "Missing id", null, 400);
    }

    // Cek sudah ada atau belum
    const existing = await prisma.address.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) {
      return errorResponse(res, "Not found", null, 404);
    }

    // Bukan pembuat tidak bisa hapus
    if (ownerId !== existing.ownerId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Register address
    const address = await prisma.address.delete({
      where: { id: Number(id) },
    });

    return successResponse(res, "Address deleted", address, 201);
  } catch (error) {
    console.error("Address delete error:", error);
    return errorResponse(
      res,
      "Register failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};
