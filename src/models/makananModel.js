
const { db } = require("../config/firebase");

const MakananModel = {
  // READ: Mengambil semua makanan milik pengguna
  getAll: async (uid) => {
    const snapshot = await db
      .collection("users")
      .doc(uid)
      .collection("custom_foods")
      .get();

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  // READ: Mengambil detail makanan berdasarkan ID
  getById: async (id, uid) => {
    const docRef = db
      .collection("users")
      .doc(uid)
      .collection("custom_foods")
      .doc(id);

    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return null;
    }

    return {
      id: snapshot.id,
      ...snapshot.data(),
    };
  },

  // CREATE: Menambahkan makanan baru
  // Urutan parameter disesuaikan dengan controller: (uid, data)
  create: async (uid, data) => {
    const docRef = await db
      .collection("users")
      .doc(uid)
      .collection("custom_foods")
      .add({
        nama_makanan: data.nama_makanan,
        kalori: Number(data.kalori),
        protein: Number(data.protein || 0),
        karbohidrat: Number(data.karbohidrat || 0),
        lemak: Number(data.lemak || 0),
        porsi: data.porsi || "1 porsi",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

    const snapshot = await docRef.get();

    return {
      id: snapshot.id,
      ...snapshot.data(),
    };
  },

  // UPDATE: Memperbarui makanan
  update: async (id, uid, data) => {
    const docRef = db
      .collection("users")
      .doc(uid)
      .collection("custom_foods")
      .doc(id);

    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return null;
    }

    await docRef.update({
      nama_makanan: data.nama_makanan,
      kalori: Number(data.kalori),
      protein: Number(data.protein || 0),
      karbohidrat: Number(data.karbohidrat || 0),
      lemak: Number(data.lemak || 0),
      porsi: data.porsi || "1 porsi",
      updated_at: new Date().toISOString(),
    });

    const updatedSnapshot = await docRef.get();

    return {
      id: updatedSnapshot.id,
      ...updatedSnapshot.data(),
    };
  },

  // DELETE: Menghapus makanan
  delete: async (id, uid) => {
    const docRef = db
      .collection("users")
      .doc(uid)
      .collection("custom_foods")
      .doc(id);

    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return false;
    }

    await docRef.delete();

    return true;
  },
};

module.exports = MakananModel;
