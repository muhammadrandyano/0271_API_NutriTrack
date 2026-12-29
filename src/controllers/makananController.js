const MakananModel = require("../models/makananModel");
const ApiError = require("../utils/apiError");
const { validateDocumentId } = require("../validations/requestValidation");
const { validateFoodPayload } = require("../validations/foodValidation");

const makananController = {
  getAll: async (req, res) => {
    const data = await MakananModel.getAll(req.user.uid);

    return res.status(200).json({
      status: "success",
      success: true,
      data,
    });
  },

  getById: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      throw new ApiError(400, "ID makanan tidak valid");
    }

    const item = await MakananModel.getById(req.params.id, req.user.uid);

    if (!item) {
      throw new ApiError(404, "Makanan tidak ditemukan");
    }

    return res.status(200).json({
      status: "success",
      success: true,
      data: item,
    });
  },

  create: async (req, res) => {
    const validation = validateFoodPayload(req.body);
    if (validation.error) {
      throw new ApiError(400, validation.error);
    }

    const created = await MakananModel.create(req.user.uid, validation.data);

    return res.status(201).json({
      status: "success",
      success: true,
      message: "Makanan berhasil ditambahkan",
      data: created,
    });
  },

  update: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      throw new ApiError(400, "ID makanan tidak valid");
    }

    const validation = validateFoodPayload(req.body);
    if (validation.error) {
      throw new ApiError(400, validation.error);
    }

    const updated = await MakananModel.update(
      req.params.id,
      req.user.uid,
      validation.data
    );

    if (!updated) {
      throw new ApiError(404, "Makanan tidak ditemukan");
    }

    return res.status(200).json({
      status: "success",
      success: true,
      message: "Makanan berhasil diperbarui",
      data: updated,
    });
  },

  delete: async (req, res) => {
    if (!validateDocumentId(req.params.id)) {
      throw new ApiError(400, "ID makanan tidak valid");
    }

    const deleted = await MakananModel.delete(req.params.id, req.user.uid);

    if (!deleted) {
      throw new ApiError(404, "Makanan tidak ditemukan");
    }

    return res.status(200).json({
      status: "success",
      success: true,
      message: "Makanan berhasil dihapus",
    });
  },
};

module.exports = makananController;
