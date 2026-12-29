const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");
const authController = require("../controllers/authController");

router.use(["/profile", "/auth"], verifyFirebaseToken);

router.get("/profile", authController.profile);
router.post("/auth/sync", authController.syncUser);

module.exports = router;