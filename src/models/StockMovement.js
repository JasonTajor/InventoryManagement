const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
    {
        itemType: {
            type: String,
            enum: ["RawMaterial", "Product"],
            required: true,
        },
        itemId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "itemType",
        },
        changeType: {
            type: String,
            enum: ["Addition", "Deduction", "Adjustment", "Replenishment", "Production", "Damaged", "Expired", "Return"],
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
        },
        previousStock: {
            type: Number,
            required: true,
        },
        newStock: {
            type: Number,
            required: true,
        },
        reference: {
            type: String, // e.g., Order ID, PO Number, or "Manual Adjustment"
            required: false,
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("StockMovement", stockMovementSchema);
