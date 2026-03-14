import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Task from "../../../models/Task";
import { decrypt } from "../../../lib/crypto";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }
  const tasksClean = tasks.map((t) => {
    const obj = t.toObject ? t.toObject() : JSON.parse(JSON.stringify(t));
    obj.description = obj.description ? decrypt(obj.description) : "";
    return obj;
  });
  res
    .status(200)
    .json({
      tasks: tasksClean,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    });
  try {
    // Connect to MongoDB
    if (!mongoose.connections[0].readyState) {
      await mongoose.connect(
        process.env.MONGODB_URI || "mongodb://localhost:27017/assignment01",
      );
    }

    // Extract token from cookies
    const cookies = req.headers.cookie;
    if (!cookies) {
      return res.status(401).json({ message: "No token provided" });
    }

    const tokenCookie = cookies
      .split(";")
      .find((c) => c.trim().startsWith("token="));
    if (!tokenCookie) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = tokenCookie.split("=")[1];

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    } catch (error) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userId = decoded.userId;

    // Parse query parameters
    const { page = 1, limit = 10, status, search } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    // Build query
    const query = { userId };

    if (status) {
      query.status = status;
    }

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Get total count
    const total = await Task.countDocuments(query);

    // Get tasks with pagination
    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const totalPages = Math.ceil(total / limitNum);

    // Return paginated results
    res.status(200).json({
      tasks,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
