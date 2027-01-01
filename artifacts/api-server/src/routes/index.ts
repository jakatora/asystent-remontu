import { Router, type IRouter } from "express";
import adminRouter from "./admin";
import healthRouter from "./health";
import placesRouter from "./places";
import pricingRouter from "./pricing";
import { searchProducts } from "../lib/designer.cjs";

const router: IRouter = Router();

router.use(healthRouter);
router.get("/designer/products", searchProducts);
router.use(placesRouter);
router.use(pricingRouter);
router.use(adminRouter);

export default router;
