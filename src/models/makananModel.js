const { db } = require("../config/firebase");

function getFoodCollection(database, uid) {
  return database
    .collection("users")
    .doc(uid)
    .collection("custom_foods");
}

function createMakananModel(database) {
  return {
    getAll: async (uid) => {
      const snapshot = await getFoodCollection(database, uid).get();

      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    },

    getById: async (id, uid) => {
      const snapshot = await getFoodCollection(database, uid).doc(id).get();

      if (!snapshot.exists) {
        return null;
      }

      return {
        id: snapshot.id,
        ...snapshot.data(),
      };
    },

    create: async (uid, data) => {
      const now = new Date().toISOString();
      const food = {
        nama_makanan: data.nama_makanan,
        kalori: Number(data.kalori),
        protein: Number(data.protein ?? 0),
        karbohidrat: Number(data.karbohidrat ?? 0),
        lemak: Number(data.lemak ?? 0),
        porsi: data.porsi ?? "1 porsi",
        created_at: now,
        updated_at: now,
      };
      const docRef = getFoodCollection(database, uid).doc();

      await docRef.create(food);

      return {
        id: docRef.id,
        ...food,
      };
    },

    update: async (id, uid, data) => {
      const docRef = getFoodCollection(database, uid).doc(id);
      const now = new Date().toISOString();

      return database.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(docRef);

        if (!snapshot.exists) {
          return null;
        }

        const updates = {
          nama_makanan: data.nama_makanan,
          kalori: Number(data.kalori),
          protein: Number(data.protein ?? 0),
          karbohidrat: Number(data.karbohidrat ?? 0),
          lemak: Number(data.lemak ?? 0),
          porsi: data.porsi ?? "1 porsi",
          updated_at: now,
        };
        transaction.update(docRef, updates);

        return {
          id: snapshot.id,
          ...snapshot.data(),
          ...updates,
        };
      });
    },

    delete: async (id, uid) => {
      const docRef = getFoodCollection(database, uid).doc(id);

      return database.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(docRef);

        if (!snapshot.exists) {
          return false;
        }

        transaction.delete(docRef);
        return true;
      });
    },
  };
}

module.exports = createMakananModel(db);
module.exports.createMakananModel = createMakananModel;
