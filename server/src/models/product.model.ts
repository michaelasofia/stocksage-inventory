import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    supplier: { type: String, required: true },
    barcode: { type: String, default: "" },
    unit: { type: String, default: "" },
    purchasePrice: { type: Number, default: 0 },
    sellingPrice: { type: Number, required: true, default: 0 },
    quantity: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, default: 0 },
    location: { type: String, default: "" },
    expiryDate: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, default: "Active" },
    dateAdded: { type: String, default: "" },
    addedBy: { type: String, default: "Admin" },
    image: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);