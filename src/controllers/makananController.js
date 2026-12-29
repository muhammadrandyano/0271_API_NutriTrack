
const MakananModel = require("../models/makananModel");
const { validateDocumentId } = require("../validations/requestValidation");
const { validateFoodPayload } = require("../validations/foodValidation");

const makananController = {
  getAll: async (req, res) => {
    try {
      const data = await MakananModel.getAll(req.user.uid);

      return res.status(200).json({
        status: "success",
        success: true,
        data,
      });
    } catch (error) {
      console.error("Error getAll makanan:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal mengambil data makanan",
      });
    }
  },

  getById: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: "ID makanan tidak valid",
      });
    }

    try {
      const item = await MakananModel.getById(
        req.params.id,
        req.user.uid
      );

      if (!item) {
        return res.status(404).json({
          status: "error",
          success: false,
          message: "Makanan tidak ditemukan",
        });
      }

      return res.status(200).json({
        status: "success",
        success: true,
        data: item,
      });
    } catch (error) {
      console.error("Error getById makanan:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal mengambil detail makanan",
      });
    }
  },

  create: async (req, res) => {
    const validation = validateFoodPayload(req.body);
    if (validation.error) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: validation.error,
      });
    }

    try {
      const created = await MakananModel.create(
        req.user.uid,
        validation.data
      );

      return res.status(201).json({
        status: "success",
        success: true,
        message: "Makanan berhasil ditambahkan",
        data: created,
      });
    } catch (error) {
      console.error("Error create makanan:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal menambahkan makanan",
      });
    }
  },

  update: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: "ID makanan tidak valid",
      });
    }

    const validation = validateFoodPayload(req.body);
    if (validation.error) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: validation.error,
      });
    }

    try {
      const updated = await MakananModel.update(
        req.params.id,
        req.user.uid,
        validation.data
      );

      if (!updated) {
        return res.status(404).json({
          status: "error",
          success: false,
          message: "Makanan tidak ditemukan",
        });
      }

      return res.status(200).json({
        status: "success",
        success: true,
        message: "Makanan berhasil diperbarui",
        data: updated,
      });
    } catch (error) {
      console.error("Error update makanan:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal memperbarui makanan",
      });
    }
  },

  delete: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      return res.status(400).json({
        status: "error",
        success: false,
        message: "ID makanan tidak valid",
      });
    }

    try {
      const deleted = await MakananModel.delete(
        req.params.id,
        req.user.uid
      );

      if (!deleted) {
        return res.status(404).json({
          status: "error",
          success: false,
          message: "Makanan tidak ditemukan",
        });
      }

      return res.status(200).json({
        status: "success",
        success: true,
        message: "Makanan berhasil dihapus",
      });
    } catch (error) {
      console.error("Error delete makanan:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal menghapus makanan",
      });
    }
  },
};

module.exports = makananController;
