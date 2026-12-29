const ApiError = require("../utils/apiError");

const clientErrorCodes = new Set([
  400,
  401,
  403,
  404,
  409,
  413,
  422,
  429,
  503,
]);

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const requestedStatus = error.statusCode ?? error.status;
  const statusCode = clientErrorCodes.has(requestedStatus)
    ? requestedStatus
    : 500;

  if (statusCode >= 500) {
    console.error("API request failed:", {
      statusCode,
      code: error.code || error.cause?.code || error.name || "Error",
    });
  }

  let message =
    statusCode >= 500
      ? "Terjadi kesalahan pada server"
      : error.message || "Request tidak valid";

  if (error.type === "entity.parse.failed") {
    message = "Format JSON request tidak valid";
  } else if (statusCode === 413) {
    message = "Ukuran request melebihi batas 1 MB";
  } else if (statusCode === 503 && error instanceof ApiError) {
    message = error.message;
  }

  return res.status(statusCode).json({
    status: "error",
    success: false,
    message,
  });
}

module.exports = errorHandler;
