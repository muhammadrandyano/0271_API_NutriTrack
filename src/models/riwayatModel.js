const { db } = require("../config/firebase");

function getUserCollection(database, userId, collectionName) {
  return database
    .collection("users")
    .doc(userId)
    .collection(collectionName);
}

function createRiwayatModel(database) {
  return {
    getByUserAndDate: async (userId, tanggal) => {
      const snapshot = await getUserCollection(
        database,
        userId,
        "riwayat"
      )
        .where("tanggal", "==", tanggal)
        .get();

      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      items.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );

      return items;
    },

    create: async ({ userId, makanan_id, jumlah, tanggal }) => {
      const foodRef = getUserCollection(
        database,
        userId,
        "custom_foods"
      ).doc(String(makanan_id));
      const historyRef = getUserCollection(
        database,
        userId,
        "riwayat"
      ).doc();
      const portionCount = Number(jumlah);

      if (!Number.isFinite(portionCount) || portionCount <= 0) {
        const error = new Error("Jumlah porsi tidak valid");
        error.statusCode = 400;
        throw error;
      }

      return database.runTransaction(async (transaction) => {
        const foodSnapshot = await transaction.get(foodRef);

        if (!foodSnapshot.exists) {
          const error = new Error("Makanan tidak ditemukan");
          error.statusCode = 404;
          throw error;
        }

        const food = foodSnapshot.data();
        const nutrients = {
          kalori: Number(food.kalori ?? 0),
          protein: Number(food.protein ?? 0),
          karbohidrat: Number(food.karbohidrat ?? 0),
          lemak: Number(food.lemak ?? 0),
        };
        const totals = {};

        for (const [nutrient, value] of Object.entries(nutrients)) {
          const total = value * portionCount;
          if (!Number.isFinite(value) || value < 0 || !Number.isFinite(total)) {
            const error = new Error("Data nutrisi makanan tidak valid");
            error.statusCode = 422;
            throw error;
          }
          totals[`total_${nutrient}`] = total;
        }

        const timestamp = new Date().toISOString();
        const data = {
          makanan_id: String(makanan_id),
          nama_makanan: food.nama_makanan,
          jumlah: portionCount,
          jumlah_porsi: portionCount,
          tanggal,
          waktu_makan: timestamp,
          ...totals,
          created_at: timestamp,
        };

        transaction.create(historyRef, data);

        return {
          id: historyRef.id,
          ...data,
        };
      });
    },

    delete: async (id, userId) => {
      const historyRef = getUserCollection(
        database,
        userId,
        "riwayat"
      ).doc(String(id));

      return database.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(historyRef);

        if (!snapshot.exists) {
          return false;
        }

        transaction.delete(historyRef);
        return true;
      });
    },
  };
}

module.exports = createRiwayatModel(db);
module.exports.createRiwayatModel = createRiwayatModel;
