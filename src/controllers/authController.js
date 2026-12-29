
const UserModel = require("../models/userModel");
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
      return res.status(400).json({
        status: "error",
        success: false,
        message: "Body request harus berupa object JSON",
      });
    }

    try {
      const { uid, name, email } = req.user;

      const customNama =
        req.body?.nama_lengkap ?? req.body?.nama;
      if (
        customNama !== undefined &&
        (typeof customNama !== "string" ||
          customNama.trim().length === 0 ||
          customNama.trim().length > 120)
      ) {
        return res.status(400).json({
          status: "error",
          success: false,
          message: "nama_lengkap harus berupa teks 1 sampai 120 karakter",
        });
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
    } catch (error) {
      console.error("Error syncUser:", error);

      return res.status(500).json({
        status: "error",
        success: false,
        message: "Gagal menyinkronkan data user",
      });
    }
  },
};

module.exports = authController;
