
const { db } = require("../config/firebase");

const RiwayatModel = {
  // Ambil riwayat berdasarkan UID pengguna dan tanggal
  getByUserAndDate: async (userId, tanggal) => {
    const snapshot = await db
      .collection("users")
      .doc(userId)
      .collection("riwayat")
      .where("tanggal", "==", tanggal)
      .get();

    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Urutkan dari waktu terbaru
    items.sort((a, b) => {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });

    return items;
  },

  // Tambahkan riwayat konsumsi
  create: async ({ userId, makanan_id, jumlah, tanggal }) => {
    const foodRef = db
      .collection("users")
      .doc(userId)
      .collection("custom_foods")
      .doc(String(makanan_id));

    const foodDoc = await foodRef.get();

    if (!foodDoc.exists) {
      const error = new Error("Makanan tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    const makanan = foodDoc.data();
    const jumlahPorsi = Number(jumlah);

    if (!Number.isFinite(jumlahPorsi) || jumlahPorsi <= 0) {
      const error = new Error("Jumlah porsi tidak valid");
      error.statusCode = 400;
      throw error;
    }

    const data = {
      makanan_id: String(makanan_id),
      nama_makanan: makanan.nama_makanan,
      jumlah: jumlahPorsi,
      jumlah_porsi: jumlahPorsi,
      tanggal,
      waktu_makan: new Date().toISOString(),
      total_kalori: Number(makanan.kalori || 0) * jumlahPorsi,
      total_protein: Number(makanan.protein || 0) * jumlahPorsi,
      total_karbohidrat: Number(makanan.karbohidrat || 0) * jumlahPorsi,
      total_lemak: Number(makanan.lemak || 0) * jumlahPorsi,
      created_at: new Date().toISOString(),
    };

    const ref = await db
      .collection("users")
      .doc(userId)
      .collection("riwayat")
      .add(data);

    return {
      id: ref.id,
      ...data,
    };
  },

  // Hapus riwayat milik pengguna
  delete: async (id, userId) => {
    const ref = db
      .collection("users")
      .doc(userId)
      .collection("riwayat")
      .doc(String(id));

    const doc = await ref.get();

    if (!doc.exists) {
      return false;
    }

    await ref.delete();
    return true;
  },
};

module.exports = RiwayatModel;
