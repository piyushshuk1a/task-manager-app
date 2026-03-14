import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Task from "../../../models/Task";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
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

    // Extract task id
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Task ID is required" });
    }

    // Find and delete task
    const deletedTask = await Task.findOneAndDelete({ _id: id, userId });

    if (!deletedTask) {
      return res
        .status(404)
        .json({ message: "Task not found or not authorized" });
    }

    // Return success message
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
