const test = require("node:test");
const assert = require("node:assert/strict");
const MakananModel = require("../src/models/makananModel");
const makananController = require("../src/controllers/makananController");
const dispatchController = require("../testHelpers/dispatchController");

async function withModelStubs(stubs, run) {
  const originals = {};
  for (const [method, stub] of Object.entries(stubs)) {
    originals[method] = MakananModel[method];
    MakananModel[method] = stub;
  }

  try {
    await run();
  } finally {
    Object.assign(MakananModel, originals);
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

test("food reads pass only the authenticated UID to the model", async () => {
  await withModelStubs(
    {
      getAll: async (uid) => {
        assert.equal(uid, "owner-1");
        return [{ id: "food-1" }];
      },
      getById: async (id, uid) => {
        assert.equal(id, "food-1");
        assert.equal(uid, "owner-1");
        return { id, nama_makanan: "Oat" };
      },
    },
    async () => {
      const listResponse = createResponse();
      await makananController.getAll({ user: { uid: "owner-1" } }, listResponse);
      assert.equal(listResponse.statusCode, 200);
      assert.deepEqual(listResponse.body.data, [{ id: "food-1" }]);

      const itemResponse = createResponse();
      await makananController.getById(
        { user: { uid: "owner-1" }, params: { id: "food-1" } },
        itemResponse
      );
      assert.equal(itemResponse.statusCode, 200);
      assert.equal(itemResponse.body.data.nama_makanan, "Oat");
    }
  );
});

test("food creation validates before persistence and returns the created record", async () => {
  let savedData;
  await withModelStubs(
    {
      create: async (uid, data) => {
        assert.equal(uid, "owner-1");
        savedData = data;
        return { id: "food-1", ...data };
      },
    },
    async () => {
      const invalidResponse = createResponse();
      await dispatchController(
        makananController.create,
        { user: { uid: "owner-1" }, body: { nama_makanan: "Oat" } },
        invalidResponse
      );
      assert.equal(invalidResponse.statusCode, 400);
      assert.equal(savedData, undefined);

      const response = createResponse();
      await makananController.create(
        {
          user: { uid: "owner-1" },
          body: { nama_makanan: "Oat", kalori: "150" },
        },
        response
      );
      assert.equal(response.statusCode, 201);
      assert.equal(response.body.data.id, "food-1");
      assert.equal(savedData.kalori, 150);
      assert.equal(savedData.protein, 0);
    }
  );
});

test("food update and delete preserve not-found responses", async () => {
  await withModelStubs(
    {
      update: async (id, uid, data) => ({
        id,
        ...data,
        owner_uid: uid,
      }),
      getById: async () => null,
      delete: async (id, uid) => id === "food-1" && uid === "owner-1",
    },
    async () => {
      const updateResponse = createResponse();
      await makananController.update(
        {
          user: { uid: "owner-1" },
          params: { id: "food-1" },
          body: { nama_makanan: "Oat", kalori: 150 },
        },
        updateResponse
      );
      assert.equal(updateResponse.statusCode, 200);
      assert.equal(updateResponse.body.data.owner_uid, "owner-1");

      const missingResponse = createResponse();
      await dispatchController(
        makananController.getById,
        { user: { uid: "owner-1" }, params: { id: "missing" } },
        missingResponse
      );
      assert.equal(missingResponse.statusCode, 404);

      const deleteResponse = createResponse();
      await makananController.delete(
        { user: { uid: "owner-1" }, params: { id: "food-1" } },
        deleteResponse
      );
      assert.equal(deleteResponse.statusCode, 200);
    }
  );
});
