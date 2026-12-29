const test = require("node:test");
const assert = require("node:assert/strict");
const authController = require("../src/controllers/authController");
const dispatchController = require("../testHelpers/dispatchController");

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

test("profile returns a stable response when Firebase has no email claim", () => {
  const res = createResponse();

  authController.profile({ user: { uid: "firebase-user-1" } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    status: "success",
    success: true,
    uid: "firebase-user-1",
    email: null,
  });
});

test("syncUser rejects an explicitly empty custom name", async () => {
  const res = createResponse();

  await dispatchController(
    authController.syncUser,
    {
      user: { uid: "firebase-user-1" },
      body: { nama_lengkap: "" },
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});
