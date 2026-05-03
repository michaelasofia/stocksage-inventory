import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userName: { type: String, required: true },
    action: { type: String, enum: ["import", "export", "add", "edit"], required: true },
    productName: { type: String, required: true },
    category: { type: String, default: "" },
    quantity: { type: Number, default: 0 },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);