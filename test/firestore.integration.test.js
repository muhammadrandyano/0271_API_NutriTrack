const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

const integrationEnabled =
  process.env.RUN_FIREBASE_INTEGRATION_TESTS === "true";

test(
  "Firebase-backed food and history HTTP CRUD is owner-scoped and cleaned up",
  { skip: !integrationEnabled },
  async () => {
    process.env.NODE_ENV = "test";
    process.env.USE_DEV_BYPASS = "true";
    process.env.DEV_BYPASS_UID = `nutritrack-test-${randomUUID()}`;

    const app = require("../app");
    const { db } = require("../src/config/firebase");
    const MakananModel = require("../src/models/makananModel");
    const RiwayatModel = require("../src/models/riwayatModel");
    const userId = process.env.DEV_BYPASS_UID;
    const server = app.listen(0, "127.0.0.1");
    const baseUrl = await new Promise((resolve, reject) => {
      server.once("listening", () => {
        resolve(`http://127.0.0.1:${server.address().port}`);
      });
      server.once("error", reject);
    });

    let foodId;
    let historyId;
    try {
      const syncResponse = await fetch(`${baseUrl}/api/auth/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: "untrusted-body-uid",
          email: "untrusted@example.com",
          nama_lengkap: "",
        }),
      });
      assert.equal(syncResponse.status, 200);
      const syncedUser = (await syncResponse.json()).data;
      assert.equal(syncedUser.firebase_uid, userId);
      assert.equal(syncedUser.email, "dev.nutritrack@example.com");
      assert.equal(syncedUser.nama_lengkap, "Dev NutriTrack");

      const createFoodResponse = await fetch(`${baseUrl}/api/makanan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_makanan: "Integration test food",
          kalori: 110,
          protein: 6,
          karbohidrat: 20,
          lemak: 2,
        }),
      });
      assert.equal(createFoodResponse.status, 201);
      const createdFood = (await createFoodResponse.json()).data;
      foodId = createdFood.id;

      const listResponse = await fetch(`${baseUrl}/api/makanan`);
      assert.equal(listResponse.status, 200);
      assert.ok(
        (await listResponse.json()).data.some((food) => food.id === foodId)
      );

      const readFoodResponse = await fetch(
        `${baseUrl}/api/makanan/${foodId}`
      );
      assert.equal(readFoodResponse.status, 200);
      assert.equal((await readFoodResponse.json()).data.kalori, 110);

      const updateFoodResponse = await fetch(
        `${baseUrl}/api/makanan/${foodId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama_makanan: "Updated integration food",
            kalori: 120,
          }),
        }
      );
      assert.equal(updateFoodResponse.status, 200);

      const tanggal = "2099-12-31";
      const createHistoryResponse = await fetch(`${baseUrl}/api/riwayat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          makanan_id: foodId,
          jumlah_porsi: 2,
          tanggal,
        }),
      });
      assert.equal(createHistoryResponse.status, 201);
      const createdHistory = (await createHistoryResponse.json()).data;
      historyId = createdHistory.id;
      assert.equal(createdHistory.total_kalori, 240);

      const readHistoryResponse = await fetch(
        `${baseUrl}/api/riwayat?tanggal=${tanggal}`
      );
      assert.equal(readHistoryResponse.status, 200);
      const historyResult = await readHistoryResponse.json();
      assert.ok(historyResult.data.some((item) => item.id === historyId));
      assert.equal(historyResult.ringkasan.total_kalori, 240);

      const deleteHistoryResponse = await fetch(
        `${baseUrl}/api/riwayat/${historyId}`,
        { method: "DELETE" }
      );
      assert.equal(deleteHistoryResponse.status, 200);
      historyId = undefined;

      const deleteFoodResponse = await fetch(
        `${baseUrl}/api/makanan/${foodId}`,
        { method: "DELETE" }
      );
      assert.equal(deleteFoodResponse.status, 200);
      foodId = undefined;
    } finally {
      try {
        if (historyId) {
          await RiwayatModel.delete(historyId, userId);
        }
      } finally {
        try {
          if (foodId) {
            await MakananModel.delete(foodId, userId);
          }
        } finally {
          try {
            await db.collection("users").doc(userId).delete();
          } finally {
            await new Promise((resolve, reject) => {
              server.close((error) => (error ? reject(error) : resolve()));
            });
          }
        }
      }
    }
  }
);
