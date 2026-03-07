const express = require("express");
const router = express.Router();
const rawMaterialController = require("../controller/rawMaterialController");
const authMiddleware = require("../middleware/authMiddleware"); // Assuming auth is needed, but we can leave public for now or use it. We will leave it public as per controller structure.

// If you want to protect these routes, uncomment the middleware lines below
// router.use(authMiddleware.verifyToken); // Example

router.post("/", rawMaterialController.createRawMaterial);
router.get("/", rawMaterialController.getAllRawMaterials);
router.get("/:id", rawMaterialController.getRawMaterialById);
router.put("/:id", rawMaterialController.updateRawMaterial);
router.delete("/:id", rawMaterialController.deleteRawMaterial);

module.exports = router;
