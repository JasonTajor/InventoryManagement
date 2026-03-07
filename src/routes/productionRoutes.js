const express = require("express");
const router = express.Router();
const productionController = require("../controller/productionController");

// MRP Report
router.get("/mrp", productionController.getMRPReport);

// BOM List
router.get("/bom", productionController.getAllBOMs);

// Calculator
router.post("/calculate", productionController.calculatePotentialBuilds);

module.exports = router;
