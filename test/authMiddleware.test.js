const test = require("node:test");
const assert = require("node:assert/strict");
const verifyFirebaseToken = require("../src/middlewares/authMiddleware");

function createRequest(authorization) {
  return { get: () => authorization };
}

function createResponse() {
  return {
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

test("attaches the verified Firebase UID and accepts bearer scheme casing", async () => {
  const middleware = verifyFirebaseToken.create({
    getFirebaseAuth: () => ({
      verifyIdToken: async (token) => {
        assert.equal(token, "signed-token");
        return { uid: "firebase-user-1", email: "user@example.com" };
      },
    }),
    devBypassEnabled: () => false,
  });
  const req = createRequest("bearer signed-token");
  const res = createResponse();
  let nextCalled = false;

  await middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.uid, "firebase-user-1");
  assert.equal(res.statusCode, null);
});

test("rejects absent and invalid Firebase ID tokens with 401", async () => {
  const middleware = verifyFirebaseToken.create({
    getFirebaseAuth: () => ({
      verifyIdToken: async () => {
        const error = new Error("invalid token");
        error.code = "auth/invalid-id-token";
        throw error;
      },
    }),
    devBypassEnabled: () => false,
  });

  const missingResponse = createResponse();
  let missingError;
  await middleware(createRequest(undefined), missingResponse, (error) => {
    missingError = error;
  });
  assert.equal(missingError.statusCode, 401);

  const invalidResponse = createResponse();
  let invalidError;
  await middleware(
    createRequest("Bearer bad-token"),
    invalidResponse,
    (error) => {
      invalidError = error;
    }
  );
  assert.equal(invalidError.statusCode, 401);
});

test("reports Firebase verification outages as 503 instead of rejecting tokens", async () => {
  const middleware = verifyFirebaseToken.create({
    getFirebaseAuth: () => ({
      verifyIdToken: async () => {
        const error = new Error("network unavailable");
        error.code = "auth/network-request-failed";
        throw error;
      },
    }),
    devBypassEnabled: () => false,
  });
  let middlewareError;

  await middleware(createRequest("Bearer token"), createResponse(), (error) => {
    middlewareError = error;
  });

  assert.equal(middlewareError.statusCode, 503);
  assert.equal(middlewareError.message, "Layanan autentikasi sementara tidak tersedia");
});

test("limits the development identity bypass to the injected non-production flag", async () => {
  const middleware = verifyFirebaseToken.create({
    getFirebaseAuth: () => {
      throw new Error("Firebase should not be called");
    },
    devBypassEnabled: () => true,
  });
  const req = createRequest(undefined);
  let nextCalled = false;

  await middleware(req, createResponse(), () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.uid, "dev-user-nutritrack-0271");
});
