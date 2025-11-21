import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { errorResponse, successResponse } from "../utils/response";
import { handleUpgrade } from "../services/subscription.service";

export const getAllOwnerSubscribe = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [ownerSubcription, total] = await Promise.all([
      prisma.ownerSubscription.findMany({
        skip,
        take: limit,
        orderBy: { expiredAt: "desc" },
        include: {
          owner: {
            include: {
              user: {
                include: {
                  profile: { select: { firstName: true, lastName: true } },
                },
              },
            },
          },
        },
      }),
      prisma.ownerSubscription.count(),
    ]);

    return successResponse(res, "Subscription merhchant fetched", {
      ownerSubcription,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getAllOwnerSubscribe error:", error);
    return errorResponse(
      res,
      "Error fetching subscription merchant",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

export const createNewSubscribe = async (req: Request, res: Response) => {
  try {
    const { userId, subscriptionId, startedAt, expiredAt, paymentReference } =
      req.body;

    if (!userId || !subscriptionId || !startedAt || !paymentReference) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    const result = await handleUpgrade(
      userId,
      subscriptionId,
      paymentReference,
      startedAt,
      expiredAt
    );
    return successResponse(res, "Subscription upgraded successfully", result);
  } catch (error: any) {
    return errorResponse(res, "Upgrade failed", error.message, 500);
  }
};
