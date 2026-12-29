const test = require("node:test");
const assert = require("node:assert/strict");
const ApiError = require("../src/utils/apiError");
const errorHandler = require("../src/middlewares/errorHandler");

function createResponse(headersSent = false) {
  return {
    headersSent,
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("formats validation, not-found, and JSON parser errors consistently", () => {
  const validation = createResponse();
  errorHandler(new ApiError(422, "Data nutrisi tidak valid"), {}, validation, () => {});
  assert.equal(validation.statusCode, 422);
  assert.deepEqual(validation.body, {
    status: "error",
    success: false,
    message: "Data nutrisi tidak valid",
  });

  const notFound = createResponse();
  errorHandler(new ApiError(404, "Makanan tidak ditemukan"), {}, notFound, () => {});
  assert.equal(notFound.statusCode, 404);
  assert.equal(notFound.body.message, "Makanan tidak ditemukan");

  const malformedJson = createResponse();
  errorHandler(
    { status: 400, type: "entity.parse.failed", message: "internal parser details" },
    {},
    malformedJson,
    () => {}
  );
  assert.equal(malformedJson.statusCode, 400);
  assert.equal(malformedJson.body.message, "Format JSON request tidak valid");
});

test("hides server details while preserving the public Firebase outage message", () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    const internalError = createResponse();
    errorHandler(
      new Error("sensitive internal details"),
      {},
      internalError,
      () => {}
    );
    assert.equal(internalError.statusCode, 500);
    assert.equal(internalError.body.message, "Terjadi kesalahan pada server");
    assert.equal(
      JSON.stringify(internalError.body).includes("sensitive internal details"),
      false
    );

    const unavailable = createResponse();
    errorHandler(
      new ApiError(503, "Layanan autentikasi sementara tidak tersedia"),
      {},
      unavailable,
      () => {}
    );
    assert.equal(unavailable.statusCode, 503);
    assert.equal(
      unavailable.body.message,
      "Layanan autentikasi sementara tidak tersedia"
    );
  } finally {
    console.error = originalError;
  }
});

test("passes errors onward when response headers have already been sent", () => {
  const error = new Error("late error");
  let passedError;

  errorHandler(error, {}, createResponse(true), (nextError) => {
    passedError = nextError;
  });

  assert.equal(passedError, error);
});
