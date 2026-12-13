import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import { env } from "./config/env.js";
import authRouter from "./routes/auth.route.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }))
app.use("/api/auth", authRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status ?? error.statusCode;
  if (status >= 400 && status < 500) {
    const message = status === 413 ? "Request body is too large." : "Invalid request body.";
    return res.status(status).json({ message });
  }

  console.error("Request failed:", error);
  return res.status(500).json({ message: "Internal server error." });
});

export { app };
