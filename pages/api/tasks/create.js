import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Task from "../../../models/Task";
import { encrypt } from "../../../lib/crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }
  const task = new Task({
    userId,
    title,
    description: description ? encrypt(description) : "",
    status: status || "pending",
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

    // Extract task data
    const { title, description, status } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    // Create new task
    const task = new Task({
      userId,
      title,
      description: description || "",
      status: status || "pending",
    });

    // Save task
    const savedTask = await task.save();

    // Return created task
    res.status(201).json(savedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
