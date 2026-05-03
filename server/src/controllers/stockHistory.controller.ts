import { Request, Response } from "express";
import StockHistory from "../models/stockHistory.model";

export const getStockHistory = async (_req: Request, res: Response) => {
  try {
    const history = await StockHistory.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (error: any) {
    res.status(500).json({
      message: error.message || "Failed to load stock history"
    });
  }
};