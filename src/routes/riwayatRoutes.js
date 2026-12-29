const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");
const riwayatController = require("../controllers/riwayatController");

router.use("/riwayat", verifyFirebaseToken);

router.get("/riwayat", riwayatController.getRiwayat);
router.post("/riwayat", riwayatController.createRiwayat);
router.delete("/riwayat/:id", riwayatController.deleteRiwayat);

module.exports = router;