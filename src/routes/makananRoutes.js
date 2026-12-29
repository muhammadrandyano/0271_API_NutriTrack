const express = require("express");
const router = express.Router();

const verifyFirebaseToken = require("../middlewares/authMiddleware");
const makananController = require("../controllers/makananController");

// Semua endpoint makanan wajib menggunakan Firebase Authentication
router.get(
  "/makanan",
  verifyFirebaseToken,
  makananController.getAll
);

router.get(
  "/makanan/:id",
  verifyFirebaseToken,
  makananController.getById
);

router.post(
  "/makanan",
  verifyFirebaseToken,
  makananController.create
);

router.put(
  "/makanan/:id",
  verifyFirebaseToken,
  makananController.update
);

router.delete(
  "/makanan/:id",
  verifyFirebaseToken,
  makananController.delete
);

module.exports = router;