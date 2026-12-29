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
      throw new ApiError(400, "Body request harus berupa object JSON");
    }

    const { uid, name, email } = req.user;
    const customNama = req.body?.nama_lengkap ?? req.body?.nama;
    if (
      customNama !== undefined &&
      (typeof customNama !== "string" ||
        customNama.trim().length === 0 ||
        Array.from(customNama.trim()).length > 120)
    ) {
      throw new ApiError(
        400,
        "nama_lengkap harus berupa teks 1 sampai 120 karakter"
      );
    }

    const user = await UserModel.upsertFromFirebase({
      firebase_uid: uid,
      nama: customNama?.trim() || name,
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
