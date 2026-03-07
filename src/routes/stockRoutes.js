const express = require("express");
const router = express.Router();
const stockController = require("../controller/stockController");

// Stock movement history
router.get("/movement", stockController.getStockHistory);

// Replenishment list
router.get("/replenishment", stockController.getReplenishmentList);

// Inventory summary (Product + RM)
router.get("/summary", stockController.getInventorySummary);

// Manual adjustment
router.post("/adjust", stockController.adjustStock);

module.exports = router;
