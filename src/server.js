import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "task-manager-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Erro interno do servidor"
  });
});

async function getMongoUri() {
  if (process.env.USE_MEMORY_DB === "true") {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const memoryServer = await MongoMemoryServer.create();
    console.log("MongoDB em memoria ativo para teste local");
    return memoryServer.getUri();
  }

  return process.env.MONGO_URI || "mongodb://127.0.0.1:27017/task_manager";
}

async function start() {
  try {
    const mongoUri = await getMongoUri();
    await mongoose.connect(mongoUri);

    app.listen(port, () => {
      console.log(`API rodando em http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao MongoDB:", error.message);
    process.exit(1);
  }
}

start();
