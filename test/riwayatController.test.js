const test = require("node:test");
const assert = require("node:assert/strict");
const RiwayatModel = require("../src/models/riwayatModel");
const riwayatController = require("../src/controllers/riwayatController");
const dispatchController = require("../testHelpers/dispatchController");

async function withModelStubs(stubs, run) {
  const originals = {};
  for (const [method, stub] of Object.entries(stubs)) {
    originals[method] = RiwayatModel[method];
    RiwayatModel[method] = stub;
  }

  try {
    await run();
  } finally {
    Object.assign(RiwayatModel, originals);
  }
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

test("history read validates date and summarizes only the authenticated user's entries", async () => {
  await withModelStubs(
    {
      getByUserAndDate: async (uid, date) => {
        assert.equal(uid, "owner-1");
        assert.equal(date, "2026-12-29");
        return [
          {
            id: "history-1",
            total_kalori: 300,
            total_protein: 10,
            total_karbohidrat: 50,
            total_lemak: 4,
          },
        ];
      },
    },
    async () => {
      const response = createResponse();
      await riwayatController.getRiwayat(
        {
          user: { uid: "owner-1" },
          query: { tanggal: "2026-12-29" },
        },
        response
      );

      assert.equal(response.statusCode, 200);
      assert.equal(response.body.ringkasan.total_kalori, 300);
      assert.equal(response.body.ringkasan.total_protein, 10);
      assert.equal(response.body.data.length, 1);
    }
  );
});

test("history creation normalizes portions and reports missing food as 404", async () => {
  await withModelStubs(
    {
      create: async (data) => {
        assert.equal(data.userId, "owner-1");
        assert.equal(data.makanan_id, "food-1");
        assert.equal(data.jumlah, 1.5);
        return { id: "history-1", ...data };
      },
    },
    async () => {
      const response = createResponse();
      await dispatchController(
        riwayatController.createRiwayat,
        {
          user: { uid: "owner-1" },
          body: {
            makanan_id: "food-1",
            jumlah_porsi: "1.5",
            tanggal: "2026-12-29",
          },
        },
        response
      );
      assert.equal(response.statusCode, 201);

      const invalidDateResponse = createResponse();
      await dispatchController(
        riwayatController.createRiwayat,
        {
          user: { uid: "owner-1" },
          body: {
            makanan_id: "food-1",
            jumlah_porsi: 1,
            tanggal: "2026-02-30",
          },
        },
        invalidDateResponse
      );
      assert.equal(invalidDateResponse.statusCode, 400);
    }
  );

  await withModelStubs(
    {
      create: async () => {
        const error = new Error("Makanan tidak ditemukan");
        error.statusCode = 404;
        throw error;
      },
    },
    async () => {
      const response = createResponse();
      await dispatchController(
        riwayatController.createRiwayat,
        {
          user: { uid: "owner-1" },
          body: { makanan_id: "missing-food", jumlah: 1 },
        },
        response
      );
      assert.equal(response.statusCode, 404);
      assert.equal(response.body.message, "Makanan tidak ditemukan");
    }
  );
});

test("history deletion passes the UID to the model and distinguishes missing records", async () => {
  await withModelStubs(
    {
      delete: async (id, uid) => id === "history-1" && uid === "owner-1",
    },
    async () => {
      const deleted = createResponse();
      await dispatchController(
        riwayatController.deleteRiwayat,
        {
          user: { uid: "owner-1" },
          params: { id: "history-1" },
        },
        deleted
      );
      assert.equal(deleted.statusCode, 200);

      const missing = createResponse();
      await dispatchController(
        riwayatController.deleteRiwayat,
        {
          user: { uid: "owner-1" },
          params: { id: "other-history" },
        },
        missing
      );
      assert.equal(missing.statusCode, 404);
    }
  );
});
