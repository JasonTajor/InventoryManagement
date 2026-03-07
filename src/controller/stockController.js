const StockMovement = require("../models/StockMovement");
const RawMaterial = require("../models/RawMaterial");
const Product = require("../models/Product");

// Get all stock movements (History)
exports.getStockHistory = async (req, res) => {
    try {
        const history = await StockMovement.find()
            .populate("itemId")
            .sort({ createdAt: -1 });

        // Format for frontend
        const formattedHistory = history.map(log => ({
            id: log._id,
            itemType: log.itemType,
            itemId: log.itemId?._id,
            itemName: log.itemId?.name || "Unknown Item",
            changeType: log.changeType,
            quantity: log.quantity,
            previousStock: log.previousStock,
            newStock: log.newStock,
            reference: log.reference,
            notes: log.notes,
            timestamp: log.createdAt
        }));

        res.status(200).json(formattedHistory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get replenishment list (Materials below reorder point)
exports.getReplenishmentList = async (req, res) => {
    try {
        const lowStockMaterials = await RawMaterial.find({
            $expr: { $lte: ["$stock", "$reorderPoint"] }
        }).populate("vendor");

        const list = lowStockMaterials.map(rm => ({
            id: rm._id,
            name: rm.name,
            unit: rm.unit,
            currentStock: rm.stock,
            reorderPoint: rm.reorderPoint,
            minStock: rm.minStock,
            vendor: rm.vendor?.name || "No Vendor",
            status: rm.stock <= rm.minStock ? "Critical" : "Reorder Needed"
        }));

        res.status(200).json(list);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get unified inventory summary (Products + RawMaterials)
exports.getInventorySummary = async (req, res) => {
    try {
        const rawMaterials = await RawMaterial.find().populate("vendor");
        const products = await Product.find().populate("category");

        const rmItems = rawMaterials.map(rm => ({
            id: rm._id,
            item: rm.name,
            type: "Raw Material",
            quantity: rm.stock,
            unit: rm.unit,
            minStock: rm.minStock || 0,
            status: rm.stock <= (rm.minStock || 0) ? "Low Stock" : (rm.stock === 0 ? "Out of Stock" : "Safe")
        }));

        const productItems = products.map(p => {
            let potentialStock = Infinity;
            let hasIngredients = p.ingredients && p.ingredients.length > 0;

            if (hasIngredients) {
                p.ingredients.forEach(ing => {
                    const builds = Math.floor((ing.rawMaterial?.stock || 0) / ing.quantity);
                    potentialStock = Math.min(potentialStock, builds);
                });
            } else {
                potentialStock = 0;
            }

            const quantity = hasIngredients ? (potentialStock === Infinity ? 0 : potentialStock) : 0;
            let status = "Available";
            if (quantity === 0) status = "Out of Stock";
            else if (quantity < 10) status = "Low Stock";

            return {
                id: p._id,
                item: p.name,
                type: "Product",
                quantity,
                unit: "pcs",
                minStock: 10,
                status
            };
        });

        const summary = [...productItems, ...rmItems];
        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Manual adjustment (for testing/corrections)
exports.adjustStock = async (req, res) => {
    try {
        const { itemType, itemId, quantity, changeType, notes } = req.body;

        if (itemType === "Product") {
            return res.status(400).json({
                message: "Manual adjustment for Products is disabled. Product stock is automatically calculated based on Raw Materials and BOM."
            });
        }

        let item = await RawMaterial.findById(itemId);
        if (!item) return res.status(404).json({ message: "Raw Material not found" });

        const additionTypes = ["Addition", "Replenishment", "Production", "Return"];
        const deductionTypes = ["Deduction", "Damaged", "Expired"];

        const previousStock = item.stock;

        if (additionTypes.includes(changeType)) {
            item.stock += Math.abs(quantity);
        } else if (deductionTypes.includes(changeType)) {
            item.stock -= Math.abs(quantity);
        } else if (changeType === "Adjustment") {
            item.stock += quantity; // Can be positive or negative
        }

        await item.save();

        const movement = await StockMovement.create({
            itemType,
            itemId,
            changeType,
            quantity,
            previousStock,
            newStock: item.stock,
            reference: "Manual Adjustment",
            notes
        });

        res.status(200).json({ message: "Stock adjusted", movement });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
