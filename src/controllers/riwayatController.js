
const RiwayatModel = require("../models/riwayatModel");
const {
  isObject,
  validateDate,
  validateDocumentId,
  validatePortion,
} = require("../validations/requestValidation");

const riwayatController = {
  // GET /api/riwayat
  getRiwayat: async (req, res) => {
    try {
      const userId = req.user.uid;
      const tanggal =
        req.query.tanggal ?? new Date().toISOString().slice(0, 10);
      if (!validateDate(tanggal)) {
        return res.status(400).json({
          status: "error",
          success: false,
          message: "tanggal harus menggunakan format YYYY-MM-DD yang valid",
        });
      }

      const items = await RiwayatModel.getByUserAndDate(
        userId,
        tanggal
      );

      const ringkasan = items.reduce(
        (acc, item) => {
          acc.total_kalori += Number(item.total_kalori || 0);
          acc.total_protein += Number(item.total_protein || 0);
          acc.total_karbohidrat += Number(item.total_karbohidrat || 0);
          acc.total_lemak += Number(item.total_lemak || 0);

          return acc;
        },
        {
          total_kalori: 0,
          total_protein: 0,
          total_karbohidrat: 0,
          total_lemak: 0,
        }
      );

      return res.status(200).json({
        status: "success",
        success: true,
        tanggal,
        ringkasan,
        data: items,
      });
    } catch (error) {
      console.error("Error getRiwayat:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal mengambil riwayat makanan",
      });
    }
  },

  // POST /api/riwayat
  createRiwayat: async (req, res) => {
    if (!isObject(req.body)) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: "Body request harus berupa object JSON",
      });
    }

    try {
      const makanan_id = req.body.makanan_id;
      const jumlah =
        req.body.jumlah_porsi ?? req.body.jumlah ?? 1;
      const tanggal =
        req.body.tanggal ?? new Date().toISOString().slice(0, 10);

      if (!validateDocumentId(makanan_id)) {
        return res.status(400).json({
          status: "error",
          success: false,
          message: "makanan_id tidak valid",
        });
      }

      const jumlahPorsi = validatePortion(jumlah);
      if (jumlahPorsi === null) {
        return res.status(400).json({
          status: "error",
          success: false,
          message: "makanan_id dan jumlah porsi yang valid wajib diisi",
        });
      }

      if (!validateDate(tanggal)) {
        return res.status(400).json({
          status: "error",
          success: false,
          message: "tanggal harus menggunakan format YYYY-MM-DD yang valid",
        });
      }

      const created = await RiwayatModel.create({
        userId: req.user.uid,
        makanan_id,
        jumlah: jumlahPorsi,
        tanggal,
      });

      return res.status(201).json({
        status: "success",
        success: true,
        message: "Riwayat konsumsi berhasil dicatat",
        data: created,
      });
    } catch (error) {
      console.error("Error createRiwayat:", error);

      const statusCode =
        error.statusCode === 404 || error.statusCode === 400
          ? error.statusCode
          : 500;
      return res.status(statusCode).json({
        status: "error",
        success: false,
        message:
          statusCode === 404
            ? error.message
            : statusCode === 400
              ? error.message
              : "Gagal mencatat riwayat makanan",
      });
    }
  },

  // DELETE /api/riwayat/:id
  deleteRiwayat: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: "ID riwayat tidak valid",
      });
    }

    try {
      const deleted = await RiwayatModel.delete(
        req.params.id,
        req.user.uid
      );

      if (!deleted) {
        return res.status(404).json({
          status: "error",
          success: false,
          message: "Riwayat tidak ditemukan",
        });
      }

      return res.status(200).json({
        status: "success",
        success: true,
        message: "Riwayat berhasil dihapus",
      });
    } catch (error) {
      console.error("Error deleteRiwayat:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal menghapus riwayat",
      });
    }
  },
};

module.exports = riwayatController;
