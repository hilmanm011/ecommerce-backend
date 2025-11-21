import { Router } from "express";
import * as subscriptionController from "../controllers/subscription.controller";
import {
  adminMiddleware,
  authMiddleware,
} from "../middlewares/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  subscriptionController.createNewSubscription
);

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  subscriptionController.getAllSubscription
);

router.get(
  "/:id",
  authMiddleware,
  adminMiddleware,
  subscriptionController.getSubscriptionById
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  subscriptionController.updateSubscription
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  subscriptionController.deleteSubscription
);

router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  subscriptionController.updateStatus
);

export default router;
