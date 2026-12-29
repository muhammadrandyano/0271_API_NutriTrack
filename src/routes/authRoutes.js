const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");
const authController = require("../controllers/authController");

router.get("/profile", verifyFirebaseToken, (req, res) => {
  res.json({
    status: "success",
    success: true,
    uid: req.user.uid,
    email: req.user.email,
  });
});

router.post("/auth/sync", verifyFirebaseToken, authController.syncUser);

module.exports = router;