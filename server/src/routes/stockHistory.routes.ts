import express from "express";
import { getStockHistory } from "../controllers/stockHistory.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/", protect, getStockHistory);

export default router;