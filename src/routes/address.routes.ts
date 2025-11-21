import { Router } from "express";
import * as addressController from "../controllers/address.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authMiddleware, addressController.getMeAddress);
router.get("/:id", authMiddleware, addressController.getAddressById);
router.post("/", authMiddleware, addressController.createAddress);
router.put("/:id", authMiddleware, addressController.updateAddress);
router.delete("/:id", authMiddleware, addressController.deleteAddress);

export default router;
