import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Task from "../../../models/Task";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ message: "Method not allowed" });
  }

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

    // Extract task data
    const { id, title, description, status } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Task ID is required" });
    }

    // Find and update task
    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId },
      { title, description, status },
      { new: true, runValidators: true },
    );

    if (!updatedTask) {
      return res
        .status(404)
        .json({ message: "Task not found or not authorized" });
    }

    // Return updated task
    res.status(200).json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
