const RawMaterial = require("../models/RawMaterial");

// @desc    Create a new raw material
// @route   POST /api/raw-materials
// @access  Public
exports.createRawMaterial = async (req, res) => {
    try {
        const { name, unit, stock, vendor, costPrice } = req.body;

        const newRawMaterial = new RawMaterial({
            name,
            unit,
            stock,
            vendor,
            costPrice,
        });

        const savedRawMaterial = await newRawMaterial.save();
        res.status(201).json(savedRawMaterial);
    } catch (error) {
        console.error("Error creating raw material:", error);
        res.status(500).json({ message: "Server error creating raw material", error: error.message });
    }
};

// @desc    Get all raw materials
// @route   GET /api/raw-materials
// @access  Public
exports.getAllRawMaterials = async (req, res) => {
    try {
        const rawMaterials = await RawMaterial.find()
            .populate("vendor")   // 👈 THIS IS THE IMPORTANT PART
            .sort({ createdAt: -1 });

        res.status(200).json(rawMaterials);
    } catch (error) {
        console.error("Error fetching raw materials:", error);
        res.status(500).json({
            message: "Server error fetching raw materials",
            error: error.message
        });
    }
};

// @desc    Get a specific raw material by ID
// @route   GET /api/raw-materials/:id
// @access  Public
exports.getRawMaterialById = async (req, res) => {
    try {
        const rawMaterial = await RawMaterial.findById(req.params.id);

        if (!rawMaterial) {
            return res.status(404).json({ message: "Raw material not found" });
        }

        res.status(200).json(rawMaterial);
    } catch (error) {
        console.error("Error fetching raw material:", error);
        res.status(500).json({ message: "Server error fetching raw material", error: error.message });
    }
};

// @desc    Update a raw material
// @route   PUT /api/raw-materials/:id
// @access  Public
exports.updateRawMaterial = async (req, res) => {
    try {
        const { name, unit, stock, vendor, costPrice } = req.body;

        const updatedRawMaterial = await RawMaterial.findByIdAndUpdate(
            req.params.id,
            { name, unit, stock, vendor, costPrice },
            { new: true, runValidators: true }
        );

        if (!updatedRawMaterial) {
            return res.status(404).json({ message: "Raw material not found" });
        }

        res.status(200).json(updatedRawMaterial);
    } catch (error) {
        console.error("Error updating raw material:", error);
        res.status(500).json({ message: "Server error updating raw material", error: error.message });
    }
};

// @desc    Delete a raw material
// @route   DELETE /api/raw-materials/:id
// @access  Public
exports.deleteRawMaterial = async (req, res) => {
    try {
        const deletedRawMaterial = await RawMaterial.findByIdAndDelete(req.params.id);

        if (!deletedRawMaterial) {
            return res.status(404).json({ message: "Raw material not found" });
        }

        res.status(200).json({ message: "Raw material deleted successfully" });
    } catch (error) {
        console.error("Error deleting raw material:", error);
        res.status(500).json({ message: "Server error deleting raw material", error: error.message });
    }
};
