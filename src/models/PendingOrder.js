const mongoose = require("mongoose");

const pendingOrderSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product reference is required"],
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
        },
        status: {
            type: String,
            enum: ["Pending", "Processed"],
            default: "Pending",
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("PendingOrder", pendingOrderSchema);
