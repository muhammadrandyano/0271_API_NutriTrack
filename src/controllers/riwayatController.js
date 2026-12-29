const RiwayatModel = require("../models/riwayatModel");
const ApiError = require("../utils/apiError");
const {
  validateDate,
  validateDocumentId,
} = require("../validations/requestValidation");
const { validateHistoryPayload } = require("../validations/historyValidation");

const riwayatController = {
  getRiwayat: async (req, res) => {
    const tanggal =
      req.query.tanggal ?? new Date().toISOString().slice(0, 10);
    if (!validateDate(tanggal)) {
      throw new ApiError(
        400,
        "tanggal harus menggunakan format YYYY-MM-DD yang valid"
      );
    }

    const items = await RiwayatModel.getByUserAndDate(
      req.user.uid,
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
  },

  createRiwayat: async (req, res) => {
    const defaultDate = new Date().toISOString().slice(0, 10);
    const validation = validateHistoryPayload(req.body, defaultDate);
    if (validation.error) {
      throw new ApiError(400, validation.error);
    }

    const created = await RiwayatModel.create({
      userId: req.user.uid,
      ...validation.data,
    });

    return res.status(201).json({
      status: "success",
      success: true,
      message: "Riwayat konsumsi berhasil dicatat",
      data: created,
    });
  },

  deleteRiwayat: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      throw new ApiError(400, "ID riwayat tidak valid");
    }

    const deleted = await RiwayatModel.delete(req.params.id, req.user.uid);
    if (!deleted) {
      throw new ApiError(404, "Riwayat tidak ditemukan");
    }

    return res.status(200).json({
      status: "success",
      success: true,
      message: "Riwayat berhasil dihapus",
    });
  },
};

module.exports = riwayatController;
