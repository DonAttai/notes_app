import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import { connectDB } from "./db/mongo.js";
import notesRouter from "./routes/notes.js";
import authRouter from "./routes/auth.js";
import errorHandler from "./middleware/errorHandler.js";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

// CORS middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (req, res) => res.json({ status: "ok" }));

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// auth routes (register, login, refresh, logout)
app.use("/api/auth", authRouter);

// notes routes (all protected)
app.use("/api/notes", notesRouter);

// central error handler
app.use(errorHandler);

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server", err);
    process.exit(1);
  }
};

start();
