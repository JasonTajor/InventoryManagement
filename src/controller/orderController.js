const Order = require("../models/Order");
const Product = require("../models/Product");
const RawMaterial = require("../models/RawMaterial");
const StockMovement = require("../models/StockMovement");

// Create a new order
exports.createOrder = async (req, res) => {
    try {
        const { customerName, contactNumber, deliveryAddress, deliveryDate, items } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "Order must contain at least one item" });
        }

        let totalAmount = 0;
        const processedItems = [];

        // Validate products and calculate total
        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ message: `Product with ID ${item.product} not found` });
            }

            // Allow pre-orders: we don't block if stock is less than quantity,
            // as we will check Raw Materials later in the pipeline.

            const itemTotal = product.price * item.quantity;
            totalAmount += itemTotal;

            processedItems.push({
                product: product._id,
                quantity: item.quantity,
                priceAtOrder: product.price
            });
        }

        const newOrder = new Order({
            customerName,
            contactNumber,
            deliveryAddress,
            deliveryDate,
            items: processedItems,
            totalAmount
        });

        const savedOrder = await newOrder.save();
        res.status(201).json(savedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all orders with fulfillment check
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate({
            path: "items.product",
            populate: { path: "ingredients.rawMaterial" }
        }).sort({ createdAt: -1 });

        const rawMaterials = await RawMaterial.find();
        const rmMap = new Map(rawMaterials.map(rm => [rm._id.toString(), rm.stock]));

        const ordersWithFulfillment = orders.map(order => {
            let status = "In Stock";
            const missingMaterials = [];

            for (const item of order.items) {
                const product = item.product;
                if (!product) continue;

                // Since static stock is removed, we check if we can manufacture it
                status = "In Stock"; // Default for items with no ingredients (not expected but handled)

                if (product.ingredients && product.ingredients.length > 0) {
                    for (const ing of product.ingredients) {
                        const totalNeeded = ing.quantity * item.quantity;
                        const available = rmMap.get(ing.rawMaterial._id?.toString()) || 0;
                        if (available < totalNeeded) {
                            status = "Insufficient Materials";
                            missingMaterials.push(ing.rawMaterial.name);
                        } else if (status === "In Stock") {
                            status = "Can Manufacture";
                        }
                    }
                } else {
                    // No ingredients defined
                    status = "Insufficient Materials";
                }
            }

            return {
                ...order.toObject(),
                fulfillmentStatus: status,
                missingMaterials: [...new Set(missingMaterials)]
            };
        });

        res.status(200).json(ordersWithFulfillment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate("items.product");
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update order status with robust auto-deduction/restoration logic
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id).populate({
            path: "items.product",
            populate: { path: "ingredients.rawMaterial" }
        });

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const productionStages = ["Preparing", "Packing", "Ready", "On Hold", "For Delivery"];
        const wasInProduction = productionStages.includes(order.status);
        const enteringProduction = productionStages.includes(status);

        // 1. AUTO-DEDUCTION: Entering production stage and not yet deducted
        if (enteringProduction && !order.isDeducted) {
            const rmDeductions = [];

            for (const item of order.items) {
                const product = item.product;
                if (!product || !product.ingredients || product.ingredients.length === 0) continue;

                for (const ing of product.ingredients) {
                    const totalNeeded = ing.quantity * item.quantity;
                    const rm = ing.rawMaterial;
                    if (!rm) continue;

                    if (rm.stock < totalNeeded) {
                        return res.status(400).json({
                            message: `Insufficient stock for Raw Material: ${rm.name}. Needed: ${totalNeeded}, Available: ${rm.stock}`
                        });
                    }
                    rmDeductions.push({ rm, quantity: totalNeeded });
                }
            }

            for (const deduction of rmDeductions) {
                const { rm, quantity } = deduction;
                const oldStock = rm.stock;
                rm.stock -= quantity;
                await rm.save();

                await StockMovement.create({
                    itemType: "RawMaterial",
                    itemId: rm._id,
                    changeType: "Deduction",
                    quantity: quantity,
                    previousStock: oldStock,
                    newStock: rm.stock,
                    reference: order._id.toString(),
                    notes: `Auto-deducted for Order ${order.customerName} (${status})`
                });
            }
            order.isDeducted = true;
        }

        // 2. AUTO-RESTORATION: Moving back to Pending or Cancelled and was already deducted
        else if ((status === "Pending" || status === "Cancelled") && order.isDeducted) {
            for (const item of order.items) {
                const product = item.product;
                if (!product || !product.ingredients) continue;

                for (const ing of product.ingredients) {
                    const quantityToReturn = ing.quantity * item.quantity;
                    const rm = await RawMaterial.findById(ing.rawMaterial._id);
                    if (!rm) continue;

                    const oldStock = rm.stock;
                    rm.stock += quantityToReturn;
                    await rm.save();

                    await StockMovement.create({
                        itemType: "RawMaterial",
                        itemId: rm._id,
                        changeType: "Addition",
                        quantity: quantityToReturn,
                        previousStock: oldStock,
                        newStock: rm.stock,
                        reference: order._id.toString(),
                        notes: `Stock restored from ${status} Order ${order.customerName}`
                    });
                }
            }
            order.isDeducted = false;
        }

        order.status = status;
        await order.save();
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
