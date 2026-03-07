const express = require("express");
const router = express.Router();
const stockController = require("../controller/stockController");

// GET /api/stock-movements -> returns stock movement history
router.get("/", stockController.getStockHistory);

// POST /api/stock-movements -> manual stock adjustment
router.post("/", stockController.adjustStock);

module.exports = router;
