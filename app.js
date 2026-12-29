
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { getCorsOrigins } = require("./src/config/runtime");
const app = express();

const authRoutes = require("./src/routes/authRoutes");
const makananRoutes = require("./src/routes/makananRoutes");
const riwayatRoutes = require("./src/routes/riwayatRoutes");

app.disable("x-powered-by");
app.use(helmet());

const corsOrigins = getCorsOrigins();
app.use(
  cors(
    corsOrigins.length
      ? {
          origin(origin, callback) {
            if (!origin || corsOrigins.includes(origin)) {
              return callback(null, true);
            }

            const error = new Error("Origin tidak diizinkan oleh CORS");
            error.status = 403;
            return callback(error);
          },
        }
      : undefined
  )
);

app.use(express.json({ limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      status: "error",
      success: false,
      message: "Terlalu banyak request, coba lagi nanti",
    }),
});
app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.json({
    status: "success",
    success: true,
    message: "NutriTrack API berjalan",
  });
});

app.use("/api", authRoutes);
app.use("/api", makananRoutes);
app.use("/api", riwayatRoutes);

app.use((req, res) => {
  res.status(404).json({
    status: "error",
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    [400, 403, 413].includes(error.status) ? error.status : 500;

  if (statusCode === 500) {
    console.error("Unhandled API error:", error.message);
  }

  return res.status(statusCode).json({
    status: "error",
    success: false,
    message:
      statusCode === 413
        ? "Ukuran request melebihi batas 1 MB"
        : statusCode === 400
          ? "Format JSON request tidak valid"
          : statusCode === 403
            ? "Origin tidak diizinkan"
          : "Terjadi kesalahan pada server",
  });
});

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT harus berupa bilangan bulat antara 1 dan 65535");
}

if (require.main === module) {
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server berjalan di http://localhost:${port}`);
  });
}

module.exports = app;
