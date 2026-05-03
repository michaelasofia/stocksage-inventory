import dotenv from "dotenv";
dotenv.config();


import http from "http";
import { Server } from "socket.io";
import app from "./app";
import { connectDB } from "./config/db";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:4200",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

connectDB();

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("MONGO:", process.env.MONGO_URI);
console.log("JWT:", process.env.JWT_SECRET);
console.log("CLIENT:", process.env.CLIENT_URL);
});