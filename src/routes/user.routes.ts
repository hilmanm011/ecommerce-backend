import { Router } from "express";
import * as userController from "../controllers/user.controller";
import {
  authMiddleware,
  adminMiddleware,
} from "../middlewares/auth.middleware";

const router = Router();

// User self-service
router.get("/me", authMiddleware, userController.getMe);
router.put("/me", authMiddleware, userController.updateMe);
router.put("/me/password", authMiddleware, userController.updatePassword);
router.post("/me/upgrade", authMiddleware, userController.upgradeMe);

// Admin
router.get("/", authMiddleware, adminMiddleware, userController.getUsers);
router.get("/:id", authMiddleware, adminMiddleware, userController.getUserById);
router.put("/:id", authMiddleware, adminMiddleware, userController.updateUser);
router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  userController.updateUserStatus
);
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  userController.deleteUser
);
router.post(
  "/:id/upgrade",
  authMiddleware,
  adminMiddleware,
  userController.upgradeUser
);

export default router;
