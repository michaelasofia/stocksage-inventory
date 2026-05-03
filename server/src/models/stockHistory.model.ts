import mongoose from "mongoose";

const stockHistorySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["import", "export"],
      required: true
    },
    productId: {
      type: String,
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    userName: {
      type: String,
      required: true
    },
    role: {
      type: String,
      default: "user"
    }
  },
  { timestamps: true }
);

export default mongoose.model("StockHistory", stockHistorySchema);