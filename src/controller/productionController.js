const Order = require("../models/Order");
const Product = require("../models/Product");
const RawMaterial = require("../models/RawMaterial");

// Get MRP Report (Aggregated requirements for pending orders)
exports.getMRPReport = async (req, res) => {
    try {
        const pendingOrders = await Order.find({
            status: { $in: ["Pending", "Preparing", "Packing", "Ready", "On Hold"] },
            isDeducted: false
        }).populate({
            path: "items.product",
            populate: [
                { path: "ingredients.rawMaterial" },
                { path: "category" }
            ]
        });

        const requirements = {};

        for (const order of pendingOrders) {
            for (const item of order.items) {
                const product = item.product;
                if (!product || !product.ingredients) continue;

                for (const ing of product.ingredients) {
                    if (!ing.rawMaterial) continue;

                    const rmId = ing.rawMaterial._id.toString();
                    const qtyNeeded = ing.quantity * item.quantity;

                    if (!requirements[rmId]) {
                        requirements[rmId] = {
                            id: rmId,
                            name: ing.rawMaterial.name,
                            unit: ing.rawMaterial.unit,
                            category: product.category?.name || "Uncategorized",
                            required: 0,
                            available: ing.rawMaterial.stock,
                            orders: []
                        };
                    }
                    requirements[rmId].required += qtyNeeded;
                    requirements[rmId].orders.push({
                        orderId: order._id.toString().substring(order._id.toString().length - 6).toUpperCase(),
                        customer: order.customerName,
                        productName: product.name,
                        qty: item.quantity
                    });
                }
            }
        }

        const report = Object.values(requirements).map(req => ({
            ...req,
            shortage: Math.max(0, req.required - req.available),
            status: req.available >= req.required ? "Sufficient" : "Shortage"
        }));

        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all BOMs (Products with their ingredients)
exports.getAllBOMs = async (req, res) => {
    try {
        const products = await Product.find()
            .populate("ingredients.rawMaterial")
            .populate("category");

        const boms = products.map(p => {
            let potentialStock = Infinity;
            if (p.ingredients && p.ingredients.length > 0) {
                p.ingredients.forEach(ing => {
                    const builds = Math.floor((ing.rawMaterial?.stock || 0) / ing.quantity);
                    potentialStock = Math.min(potentialStock, builds);
                });
            } else {
                potentialStock = 0;
            }

            const currentStock = potentialStock === Infinity ? 0 : potentialStock;

            return {
                productId: p._id,
                productName: p.name,
                category: p.category?.name || "Uncategorized",
                ingredients: p.ingredients.map(ing => ({
                    rmId: ing.rawMaterial?._id,
                    name: ing.rawMaterial?.name,
                    unit: ing.rawMaterial?.unit,
                    quantity: ing.quantity,
                    available: ing.rawMaterial?.stock || 0
                })),
                currentStock,
                status: currentStock === 0 ? "Out of Stock" : (currentStock < 10 ? "Low Stock" : "Available")
            };
        });

        res.status(200).json(boms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Calculate potential builds for a specific product selection (The Calculator)
exports.calculatePotentialBuilds = async (req, res) => {
    try {
        const { products } = req.body; // Array of { productId, quantity }

        if (!products || !Array.isArray(products)) {
            return res.status(400).json({ message: "Invalid products array" });
        }

        const totalRequirements = {};
        const results = [];

        for (const item of products) {
            const product = await Product.findById(item.productId).populate("ingredients.rawMaterial");
            if (!product) continue;

            const buildsPossible = [];

            for (const ing of product.ingredients) {
                if (!ing.rawMaterial) continue;
                const rmId = ing.rawMaterial._id.toString();
                const totalNeeded = ing.quantity * item.quantity;

                totalRequirements[rmId] = (totalRequirements[rmId] || 0) + totalNeeded;

                buildsPossible.push({
                    rmName: ing.rawMaterial.name,
                    needed: totalNeeded,
                    available: ing.rawMaterial.stock,
                    shortage: Math.max(0, totalNeeded - ing.rawMaterial.stock)
                });
            }

            results.push({
                productName: product.name,
                requestedQty: item.quantity,
                details: buildsPossible
            });
        }

        const rmIds = Object.keys(totalRequirements);
        const rawMaterials = await RawMaterial.find({ _id: { $in: rmIds } });
        const aggregateShortage = [];

        for (const rm of rawMaterials) {
            const needed = totalRequirements[rm._id.toString()];
            if (needed > rm.stock) {
                aggregateShortage.push({
                    name: rm.name,
                    needed,
                    available: rm.stock,
                    shortage: needed - rm.stock
                });
            }
        }

        res.status(200).json({
            canBuild: aggregateShortage.length === 0,
            breakdown: results,
            missingMaterials: aggregateShortage
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
