import { Request, Response } from "express";
import Product from "../models/product.model";
import Notification from "../models/notification.model";
import StockHistory from "../models/stockHistory.model";
import { io } from "../server";

const createUserNotification = async (data: {
  userName: string;
  role: string;
  action: "import" | "export" | "add" | "edit";
  productName: string;
  category?: string;
  quantity?: number;
}) => {
  if (data.role === "admin") return null;

  const notification = await Notification.create({
    userName: data.userName,
    action: data.action,
    productName: data.productName,
    category: data.category || "",
    quantity: data.quantity || 0,
    message: `${data.userName} ${data.action}ed ${data.productName}`,
    isRead: false
  });

  io.emit("notificationCreated", notification);

  return notification;
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const userName = req.body.addedBy || "Unknown";
    const role = req.body.role || "user";

    const product = await Product.create({
      productId: req.body.productId || "PRD-" + Date.now(),
      name: req.body.name,
      category: req.body.category,
      supplier: req.body.supplier,
      barcode: req.body.barcode || "",
      unit: req.body.unit || "",
      purchasePrice: Number(req.body.purchasePrice || 0),
      sellingPrice: Number(req.body.sellingPrice || 0),
      quantity: Number(req.body.quantity || 0),
      location: req.body.location || "",
      expiryDate: req.body.expiryDate || "",
      description: req.body.description || "",
      dateAdded: req.body.dateAdded || "",
      addedBy: userName,
      image: req.file ? req.file.filename : ""
    });

    await createUserNotification({
      userName,
      role,
      action: "add",
      productName: product.name,
      category: product.category,
      quantity: product.quantity
    });

    io.emit("productChanged", product);

    res.status(201).json(product);
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to create product" });
  }
};

export const getProducts = async (_req: Request, res: Response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to fetch products" });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const oldProduct = await Product.findById(req.params.id);

    if (!oldProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const userName = req.body.addedBy || "Unknown";
    const role = req.body.role || "user";

    const oldQty = Number(oldProduct.quantity || 0);
    const newQty = Number(req.body.quantity || 0);
    const diff = newQty - oldQty;

    let action: "import" | "export" | "edit" = "edit";
    if (diff > 0) action = "import";
    if (diff < 0) action = "export";

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        productId: req.body.productId,
        name: req.body.name,
        category: req.body.category,
        supplier: req.body.supplier,
        barcode: req.body.barcode || "",
        unit: req.body.unit || "",
        purchasePrice: Number(req.body.purchasePrice || 0),
        sellingPrice: Number(req.body.sellingPrice || 0),
        quantity: newQty,
        location: req.body.location || "",
        expiryDate: req.body.expiryDate || "",
        description: req.body.description || "",
        dateAdded: req.body.dateAdded || "",
        addedBy: userName
      },
      { new: true }
    );

    if (action === "import" || action === "export") {
      const history = await StockHistory.create({
        type: action,
        productId: req.params.id,
        productName: req.body.name,
        category: req.body.category,
        quantity: Math.abs(diff),
        userName,
        role
      });

      io.emit("stockHistoryCreated", history);
    }

    await createUserNotification({
      userName,
      role,
      action,
      productName: req.body.name,
      category: req.body.category,
      quantity: Math.abs(diff)
    });

    io.emit("productChanged", updatedProduct);

    res.json(updatedProduct);
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to update product" });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    io.emit("productDeleted", req.params.id);

    res.json({ message: "Product deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ message: error.message || "Failed to delete product" });
  }
};