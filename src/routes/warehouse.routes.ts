import { Router } from "express";
import * as warehouseController from "../controllers/warehouse.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authMiddleware, warehouseController.getWarehouse);
router.get("/:id", authMiddleware, warehouseController.getWarehouseById);
router.post("/", authMiddleware, warehouseController.createWarehouse);
router.put("/:id", authMiddleware, warehouseController.updateWarehouse);
router.delete("/:id", authMiddleware, warehouseController.deleteWarehouse);

export default router;
