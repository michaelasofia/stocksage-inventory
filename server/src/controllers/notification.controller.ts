import { Request, Response } from "express";
import Notification from "../models/notification.model";

export const getNotifications = async (_req: Request, res: Response) => {
  try {
    const notifications = await Notification.find({ isRead: false }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to load notifications" });
  }
};

export const markAllNotificationsRead = async (_req: Request, res: Response) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.json({ message: "Notifications cleared" });
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to clear notifications" });
  }
};