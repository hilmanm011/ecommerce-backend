import { Router } from "express";
import * as staffController from "../controllers/staff.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authMiddleware, staffController.getMeStaffs);
router.get("/:id", authMiddleware, staffController.getStaffById);
// router.post("/", authMiddleware, staffController.createWarehouse);
// router.put("/:id", authMiddleware, staffController.updateWarehouse);
// router.delete("/:id", authMiddleware, staffController.deleteWarehouse);

export default router;
