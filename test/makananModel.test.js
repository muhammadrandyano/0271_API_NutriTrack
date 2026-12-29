const test = require("node:test");
const assert = require("node:assert/strict");
const { createMakananModel } = require("../src/models/makananModel");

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
      update: async (data) => {
        if (!documents.has(path)) {
          throw new Error("Document does not exist");
        }
        documents.set(path, { ...documents.get(path), ...data });
      },
      delete: async () => documents.delete(path),
      collection: (name) => makeCollection(`${path}/${name}`),
    };
  }

  function makeCollection(path) {
    return {
      doc: (id) =>
        makeDocument(`${path}/${id ?? `food-${++nextId}`}`),
      get: async () => ({
        docs: [...documents.entries()]
          .filter(([docPath]) => docPath.startsWith(`${path}/`))
          .map(([docPath]) => makeSnapshot(docPath.split("/").pop(), docPath)),
      }),
    };
  }

  return {
    collection: makeCollection,
    runTransaction: async (callback) =>
      callback({
        get: (ref) => ref.get(),
        update: (ref, data) => ref.update(data),
        delete: (ref) => ref.delete(),
      }),
  };
}

test("food CRUD stays scoped to the provided Firebase UID", async () => {
  const model = createMakananModel(createFakeFirestore());
  const created = await model.create("owner-1", {
    nama_makanan: "Nasi",
    kalori: 120,
  });

  assert.equal(created.protein, 0);
  assert.equal(await model.getById(created.id, "other-user"), null);
  assert.equal(
    await model.update(created.id, "other-user", {
      nama_makanan: "Changed",
      kalori: 1,
    }),
    null
  );
  assert.equal(await model.delete(created.id, "other-user"), false);

  const updated = await model.update(created.id, "owner-1", {
    nama_makanan: "Nasi merah",
    kalori: 150,
  });
  assert.equal(updated.nama_makanan, "Nasi merah");
  assert.equal(updated.kalori, 150);
  assert.equal(await model.delete(created.id, "owner-1"), true);
  assert.equal(await model.getById(created.id, "owner-1"), null);
});
