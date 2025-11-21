import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import subscriptionRoutes from "./subscription.routes";
import ownerSubscriptionRoutes from "./owner-subscription.routes";
import ownerRoutes from "./owner.routes";
import addressRoutes from "./address.routes";
import warehouseRoutes from "./warehouse.routes";
import staffRoutes from "./staff.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/owner-subscription", ownerSubscriptionRoutes);
router.use("/owners", ownerRoutes);
router.use("/address", addressRoutes);
router.use("/warehouses", warehouseRoutes);
router.use("/staffs", staffRoutes);

export default router;
