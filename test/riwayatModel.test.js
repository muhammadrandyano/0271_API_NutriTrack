const test = require("node:test");
const assert = require("node:assert/strict");
const { createRiwayatModel } = require("../src/models/riwayatModel");

function createFakeFirestore() {
  const documents = new Map();
  let nextId = 0;

  function makeSnapshot(id, path) {
    const data = documents.get(path);
    return {
      id,
      exists: data !== undefined,
      data: () => (data === undefined ? undefined : structuredClone(data)),
    };
  }

  function makeDocument(path) {
    const id = path.split("/").pop();
    return {
      id,
      get: async () => makeSnapshot(id, path),
      create: async (data) => {
        if (documents.has(path)) {
          throw new Error("Document already exists");
        }
        documents.set(path, structuredClone(data));
      },
      delete: async () => documents.delete(path),
      collection: (name) => makeCollection(`${path}/${name}`),
    };
  }

  function makeCollection(path) {
    return {
      doc: (id) => makeDocument(`${path}/${id ?? `doc-${++nextId}`}`),
      where: (field, operator, value) => ({
        get: async () => ({
          docs: [...documents.entries()]
            .filter(
              ([docPath, data]) =>
                docPath.startsWith(`${path}/`) &&
                operator === "==" &&
                data[field] === value
            )
            .map(([docPath]) =>
              makeSnapshot(docPath.split("/").pop(), docPath)
            ),
        }),
      }),
    };
  }

  return {
    collection: makeCollection,
    runTransaction: async (callback) =>
      callback({
        get: (ref) => ref.get(),
        create: (ref, data) => ref.create(data),
        delete: (ref) => ref.delete(),
      }),
  };
}

test("history snapshots nutrients from the owner's food and deletes by owner", async () => {
  const database = createFakeFirestore();
  const model = createRiwayatModel(database);
  const food = database
    .collection("users")
    .doc("owner-1")
    .collection("custom_foods")
    .doc("food-1");

  await food.create({
    nama_makanan: "Oat",
    kalori: 150,
    protein: 5,
    karbohidrat: 27,
    lemak: 3,
  });

  const history = await model.create({
    userId: "owner-1",
    makanan_id: "food-1",
    jumlah: 2,
    tanggal: "2026-12-29",
  });

  assert.equal(history.total_kalori, 300);
  assert.equal(history.total_protein, 10);
  assert.deepEqual(
    await model.getByUserAndDate("owner-1", "2026-12-29"),
    [history]
  );
  assert.deepEqual(await model.getByUserAndDate("other-user", "2026-12-29"), []);
  assert.equal(await model.delete(history.id, "other-user"), false);
  assert.equal(await model.delete(history.id, "owner-1"), true);
});

test("history creation rejects missing foods and non-finite nutrition totals", async () => {
  const database = createFakeFirestore();
  const model = createRiwayatModel(database);

  await assert.rejects(
    model.create({
      userId: "owner-1",
      makanan_id: "missing-food",
      jumlah: 1,
      tanggal: "2026-12-29",
    }),
    { statusCode: 404 }
  );

  const food = database
    .collection("users")
    .doc("owner-1")
    .collection("custom_foods")
    .doc("overflow-food");
  await food.create({
    nama_makanan: "Invalid",
    kalori: Number.MAX_VALUE,
  });

  await assert.rejects(
    model.create({
      userId: "owner-1",
      makanan_id: "overflow-food",
      jumlah: 2,
      tanggal: "2026-12-29",
    }),
    { statusCode: 422 }
  );
});
