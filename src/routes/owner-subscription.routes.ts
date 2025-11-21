import { Router } from "express";
import * as ownerSubscriptionController from "../controllers/owner-subscription.controller";
import {
  adminMiddleware,
  authMiddleware,
} from "../middlewares/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  ownerSubscriptionController.createNewSubscribe
);

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  ownerSubscriptionController.getAllOwnerSubscribe
);

export default router;
