import { Router } from "express";
import * as ownerController from "../controllers/owner.controller";
import {
  adminMiddleware,
  authMiddleware,
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  ownerController.getIdleOwnerSubscription
);

export default router;
