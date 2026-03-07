const express = require("express");
const router = express.Router();
const stockController = require("../controller/stockController");

// GET /api/replenishment -> returns list of materials needing replenishment
router.get("/", stockController.getReplenishmentList);

module.exports = router;
