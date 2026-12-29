const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");
const authController = require("../controllers/authController");

router.get("/profile", verifyFirebaseToken, authController.profile);
router.post("/auth/sync", verifyFirebaseToken, authController.syncUser);

module.exports = router;