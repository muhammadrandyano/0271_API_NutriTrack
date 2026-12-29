const test = require("node:test");
const assert = require("node:assert/strict");
const buildUserData = require("../src/utils/userProfile");

test("does not invent an email when Firebase has no email claim", () => {
  const data = buildUserData(
    { firebase_uid: "firebase-user-1" },
    null,
    "2026-12-29T00:00:00.000Z"
  );

  assert.equal(data.email, undefined);
  assert.equal(data.nama_lengkap, "Pengguna NutriTrack");
  assert.equal(data.created_at, "2026-12-29T00:00:00.000Z");
});

test("preserves existing profile values when claims are absent", () => {
  const existing = {
    nama_lengkap: "Nama Pengguna",
    email: "user@example.com",
    created_at: "2026-01-01T00:00:00.000Z",
  };
  const data = buildUserData(
    { firebase_uid: "firebase-user-1" },
    existing,
    "2026-12-29T00:00:00.000Z"
  );

  assert.equal(data.nama_lengkap, existing.nama_lengkap);
  assert.equal(data.email, undefined);
  assert.equal(data.created_at, undefined);
});

test("rejects missing or oversized Firebase UIDs", () => {
  assert.throws(
    () =>
      buildUserData(
        { firebase_uid: "" },
        null,
        "2026-12-29T00:00:00.000Z"
      ),
    /Firebase UID/
  );
  assert.throws(
    () =>
      buildUserData(
        { firebase_uid: "u".repeat(129) },
        null,
        "2026-12-29T00:00:00.000Z"
      ),
    /Firebase UID/
  );
});
