import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { errorResponse, successResponse } from "../utils/response";

// Create New Subscription Package
export const createNewSubscription = async (req: Request, res: Response) => {
  try {
    const { name, price, maxWarehouses, maxStaffs, maxProducts, duration } =
      req.body;

    if (
      !name ||
      !price ||
      !maxWarehouses ||
      !maxStaffs ||
      !maxProducts ||
      !duration ||
      !["MONTHLY", "YEARLY"].includes(duration)
    ) {
      return errorResponse(res, "Missing required fields", null, 400);
    }

    // Cek name sudah ada atau belum
    const existing = await prisma.subscription.findFirst({ where: { name } });
    if (existing) {
      return errorResponse(res, "Name already used", null, 400);
    }

    // Buat user sekaligus profile & link ke owner
    const subscription = await prisma.subscription.create({
      data: {
        name,
        price,
        maxWarehouses,
        maxStaffs,
        maxProducts,
        duration,
        status: "ACTIVE",
      },
    });

    return successResponse(res, "Subscription created", subscription, 201);
  } catch (error) {
    console.error("create subscription error:", error);
    return errorResponse(
      res,
      "Create subscription failed",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// Get All Subscription Package (with optional pagination)
export const getAllSubscription = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [subscriptions, total] = await Promise.all([
      prisma.subscription.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count(),
    ]);

    return successResponse(res, "Subscription fetched", {
      subscriptions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getSubscriptionPackage error:", error);
    return errorResponse(
      res,
      "Error fetching subscription",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// Get Subscription Package by ID
export const getSubscriptionById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const subscription = await prisma.subscription.findUnique({
      where: { id: Number(id) },
    });

    if (!subscription)
      return errorResponse(res, "Subscription not found", null, 404);

    return successResponse(res, "Subscription fetched", subscription);
  } catch (error) {
    console.error("getSubscriptionPackageById error:", error);
    return errorResponse(
      res,
      "Error fetching subscription",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// Update Subscription Package
export const updateSubscription = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, price, maxWarehouses, maxStaffs, maxProducts, duration } =
      req.body;

    const updatedSubscription = await prisma.subscription.update({
      where: { id: Number(id) },
      data: {
        name,
        price,
        maxWarehouses,
        maxStaffs,
        maxProducts,
        duration,
      },
    });

    return successResponse(res, "Subscription updated", updatedSubscription);
  } catch (error) {
    console.error("updateSubscription error:", error);
    return errorResponse(
      res,
      "Error updating subscription",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// Update Status Subscription Package
export const updateStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
      return errorResponse(
        res,
        "Invalid status. Must be one of ACTIVE, INACTIVE",
        null,
        400
      );
    }

    const subscription = await prisma.subscription.findUnique({
      where: { id: Number(id) },
    });
    if (!subscription)
      return errorResponse(res, "Subscription not found", null, 404);

    const updatedSubscription = await prisma.subscription.update({
      where: { id: Number(id) },
      data: { status },
    });

    return successResponse(
      res,
      "Subscription status updated",
      updatedSubscription
    );
  } catch (error) {
    console.error("updateSubscriptionStatus error:", error);
    return errorResponse(
      res,
      "Failed to update subscription status",
      error instanceof Error ? error.message : error,
      500
    );
  }
};

// Delete Subscription Package
export const deleteSubscription = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const checkOwnerSubs = await prisma.ownerSubscription.findFirst({
      where: { subscriptionId: Number(id) },
    });

    if (checkOwnerSubs) {
      return errorResponse(res, "Subscription package has been used");
    }

    await prisma.subscription.delete({ where: { id: Number(id) } });

    return successResponse(res, "Subscription deleted successfully");
  } catch (error) {
    console.error("deleteSubscription error:", error);
    return errorResponse(
      res,
      "Error deleting subscription",
      error instanceof Error ? error.message : error,
      500
    );
  }
};
