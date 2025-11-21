import { Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/response";
import { prisma } from "../lib/prisma";
import { AuthPayload } from "../types/payload";
import { JwtPayload } from "jsonwebtoken";

export const getWarehouse = async (req: Request, res: Response) => {
  try {
    const { ownerId, role } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [warehouses, total] = await Promise.all([
      prisma.warehouses.findMany({
        skip,
        take: limit,
        where: !["SUPERADMIN", "ADMIN"].includes(role)
          ? { ownerId }
          : undefined,
        orderBy: { createdAt: "desc" },
      }),
      prisma.warehouses.count(),
    ]);

    return successResponse(res, "Warehouses me fetched", {
      warehouses,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getMeWarehouses error:", error);
    return errorResponse(
      res,
      "Error fetching warehouses",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const getWarehouseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const warehouse = await prisma.warehouses.findUnique({
      where: { id: Number(id) },
      include: { address: true },
    });

    if (!warehouse) return errorResponse(res, "Warehouse not found", null, 404);

    return successResponse(res, "Warehouse fetched", warehouse);
  } catch (error) {
    console.error("getWarehouseById error:", error);
    return errorResponse(
      res,
      "Error fetching warehouse",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const createWarehouse = async (req: Request, res: Response) => {
  try {
    const { name, addressId, isPrimary = false } = req.body;
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }

    // Validasi input
    if (!name || !addressId) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    // Cek sudah ada atau belum
    const existing = await prisma.warehouses.findFirst({
      where: { ownerId: ownerId, name },
    });
    if (existing) {
      return errorResponse(res, "Warehouse name already used", null, 400);
    }

    // Create warehouses
    const warehouse = await prisma.warehouses.create({
      data: {
        name,
        ownerId,
        addressId: Number(addressId),
        isPrimary,
      },
    });

    return successResponse(res, "Warehouse created", warehouse, 201);
  } catch (error) {
    console.error("Create warehouse error:", error);
    return errorResponse(
      res,
      "Create warehouse failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const updateWarehouse = async (req: Request, res: Response) => {
  try {
    const { name, addressId, isPrimary } = req.body;
    const { ownerId } = (req as JwtPayload).user as AuthPayload;
    const { id } = req.params;
    if (!ownerId) {
      return errorResponse(res, "Missing owner", null, 400);
    }
    if (!id) {
      return errorResponse(res, "Missing id", null, 400);
    }

    // Validasi input
    if (!name || !addressId) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    const findExists = await prisma.warehouses.findUnique({
      where: { id: Number(id) },
    });
    if (!findExists) {
      return errorResponse(res, "Not found", null, 404);
    }
    // Cek sudah ada atau belum
    if (name !== findExists.name) {
      const existing = await prisma.warehouses.findFirst({
        where: { ownerId: ownerId, name },
      });
      if (existing) {
        return errorResponse(res, "Warehouse name already used", null, 400);
      }
    }

    // Update warehouse
    const warehouse = await prisma.warehouses.update({
      where: { id: Number(id) },
      data: {
        name,
        addressId,
        isPrimary: isPrimary || findExists.isPrimary,
      },
    });

    return successResponse(res, "Warehouse updated", warehouse, 200);
  } catch (error) {
    console.error("Warehouse update error:", error);
    return errorResponse(
      res,
      "Warehouse update failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const deleteWarehouse = async (req: Request, res: Response) => {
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
    const existing = await prisma.warehouses.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) {
      return errorResponse(res, "Not found", null, 404);
    }

    // Bukan pembuat tidak bisa hapus
    if (ownerId !== existing.ownerId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Delete warehouse
    const warehouse = await prisma.warehouses.delete({
      where: { id: Number(id) },
    });

    return successResponse(res, "Warehouse deleted", warehouse, 201);
  } catch (error) {
    console.error("Warehouse delete error:", error);
    return errorResponse(
      res,
      "Warehouse delete failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};
