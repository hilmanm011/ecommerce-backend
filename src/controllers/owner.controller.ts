import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { errorResponse, successResponse } from "../utils/response";

export const getIdleOwnerSubscription = async (req: Request, res: Response) => {
  try {
    const userOwners = await prisma.user.findMany({
      where: {
        status: "ACTIVE",
        role: {
          notIn: ["SUPERADMIN", "ADMIN"],
        },
        // Hanya ambil user yang owner-nya **tidak punya subscription aktif saat ini**
        owner: {
          subscriptions: {
            none: {
              status: "ACTIVE",
              expiredAt: {
                gte: new Date(), // masih berlaku
              },
            },
          },
        },
      },
      include: {
        owner: {
          include: {
            subscriptions: {
              include: {
                subscription: true,
              },
            },
          },
        },
        profile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse(res, "Idle users for subscriptions fetched", {
      userOwners,
    });
  } catch (error) {
    console.error("getIdleUserSubscription error:", error);
    return errorResponse(
      res,
      "Error fetching idle users",
      error instanceof Error ? error.message : error,
      500
    );
  }
};
