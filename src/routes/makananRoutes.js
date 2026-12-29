const express = require("express");
const router = express.Router();

const verifyFirebaseToken = require("../middlewares/authMiddleware");
const makananController = require("../controllers/makananController");

router.use("/makanan", verifyFirebaseToken);

router.get("/makanan", makananController.getAll);
router.get("/makanan/:id", makananController.getById);
router.post("/makanan", makananController.create);
router.put("/makanan/:id", makananController.update);
router.delete("/makanan/:id", makananController.delete);

module.exports = router;