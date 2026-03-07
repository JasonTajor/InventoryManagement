const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product reference is required"],
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
        },
        priceAtOrder: {
            type: Number,
            required: [true, "Price at time of order is required"],
            min: [0, "Price cannot be negative"],
        },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
        },
        contactNumber: {
            type: String,
            required: [true, "Contact number is required"],
            trim: true,
        },
        deliveryAddress: {
            type: String,
            required: [true, "Delivery address is required"],
            trim: true,
        },
        orderDate: {
            type: Date,
            default: Date.now,
        },
        deliveryDate: {
            type: Date,
            required: false,
        },
        items: [orderItemSchema],
        totalAmount: {
            type: Number,
            required: true,
            min: [0, "Total amount cannot be negative"],
        },
        status: {
            type: String,
            enum: ["Pending", "Preparing", "Packing", "Ready", "On Hold", "For Delivery", "Delivered", "Cancelled"],
            default: "Pending",
        },
        isDeducted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Order", orderSchema);
