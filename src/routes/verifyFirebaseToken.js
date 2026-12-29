const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middlewares/authMiddleware");

// Contoh endpoint yang dilindungi token Firebase
router.get("/profile", verifyFirebaseToken, (req, res) => {
  res.json({
    status: "success",
    success: true,
    uid: req.user.uid,
    email: req.user.email,
  });
});

module.exports = router;