const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");
const riwayatController = require("../controllers/riwayatController");

router.get("/riwayat", verifyFirebaseToken, riwayatController.getRiwayat);
router.post("/riwayat", verifyFirebaseToken, riwayatController.createRiwayat);
router.delete("/riwayat/:id", verifyFirebaseToken, riwayatController.deleteRiwayat);

module.exports = router;