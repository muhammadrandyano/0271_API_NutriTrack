const UserModel = require("../models/userModel");
const ApiError = require("../utils/apiError");
const { isObject } = require("../validations/requestValidation");

const authController = {
  profile: (req, res) =>
    res.status(200).json({
      status: "success",
      success: true,
      uid: req.user.uid,
      email: req.user.email ?? null,
    }),

  syncUser: async (req, res) => {
    if (req.body !== undefined && !isObject(req.body)) {
      throw new ApiError(
        400,
        'Body request harus berupa object JSON, misalnya {"nama_lengkap":"Nama Pengguna"}'
      );
    }

    const { uid, name, email } = req.user;
    const requestedName =
      req.body?.nama_lengkap ?? req.body?.nama ?? req.body?.name;
    const customNama =
      typeof requestedName === "string" ? requestedName.trim() : requestedName;
    if (
      customNama !== undefined &&
      customNama !== null &&
      (typeof customNama !== "string" ||
        Array.from(customNama).length > 120)
    ) {
      throw new ApiError(
        400,
        "nama_lengkap, nama, atau name harus berupa teks maksimal 120 karakter"
      );
    }

    const user = await UserModel.upsertFromFirebase({
      firebase_uid: uid,
      nama: customNama || name,
      email,
    });

    return res.status(200).json({
      status: "success",
      success: true,
      message: "Data user berhasil disinkronkan",
      data: user,
    });
  },
};

module.exports = authController;
