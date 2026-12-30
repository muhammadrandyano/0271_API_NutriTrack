const test = require("node:test");
const assert = require("node:assert/strict");
const UserModel = require("../src/models/userModel");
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

test("syncUser accepts an empty optional name and uses verified token identity", async (t) => {
  const res = createResponse();
  const originalUpsert = UserModel.upsertFromFirebase;
  let savedProfile;
  UserModel.upsertFromFirebase = async (profile) => {
    savedProfile = profile;
    return { id: profile.firebase_uid, ...profile };
  };
  t.after(() => {
    UserModel.upsertFromFirebase = originalUpsert;
  });

  await dispatchController(
    authController.syncUser,
    {
      user: { uid: "verified-uid", email: "verified@example.com", name: "Verified" },
      body: {
        uid: "untrusted-body-uid",
        email: "untrusted@example.com",
        nama_lengkap: "   ",
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.deepEqual(savedProfile, {
    firebase_uid: "verified-uid",
    nama: "Verified",
    email: "verified@example.com",
  });
});

test("syncUser accepts the Android name alias and reports invalid values clearly", async (t) => {
  const originalUpsert = UserModel.upsertFromFirebase;
  UserModel.upsertFromFirebase = async (profile) => profile;
  t.after(() => {
    UserModel.upsertFromFirebase = originalUpsert;
  });

  const success = createResponse();
  await dispatchController(
    authController.syncUser,
    {
      user: { uid: "verified-uid" },
      body: { name: "  Android User  " },
    },
    success
  );
  assert.equal(success.statusCode, 200);
  assert.equal(success.body.data.nama, "Android User");

  const invalid = createResponse();
  await dispatchController(
    authController.syncUser,
    { user: { uid: "verified-uid" }, body: { name: 42 } },
    invalid
  );
  assert.equal(invalid.statusCode, 400);
  assert.match(invalid.body.message, /nama_lengkap, nama, atau name/);
});
