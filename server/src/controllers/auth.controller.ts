import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.model";
import { generateToken } from "../utils/generateToken";

const ADMIN_KEY = process.env.ADMIN_KEY || "STOCKSAGE-ADMIN-2026";

export const register = async (req: Request, res: Response) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const role = req.body.role || "user";
    const adminKey = req.body.adminKey || "";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all required fields" });
    }

    if (role === "admin" && adminKey !== ADMIN_KEY) {
      return res.status(403).json({ message: "Invalid admin registration key" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: generateToken(user._id.toString(), user.role)
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    let passwordMatch = false;

    // Works for bcrypt passwords
    if (user.password.startsWith("$2a$") || user.password.startsWith("$2b$")) {
      passwordMatch = await bcrypt.compare(password, user.password);
    }

    // Temporary support for old plain-text passwords
    if (!passwordMatch && user.password === password) {
      passwordMatch = true;

      // Upgrade old plain password into bcrypt hash
      user.password = await bcrypt.hash(password, 10);
      await user.save();
    }

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: generateToken(user._id.toString(), user.role)
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error });
  }
};