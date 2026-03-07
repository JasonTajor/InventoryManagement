const mongoose = require("mongoose");

const rawMaterialSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Raw Material name is required"],
            trim: true,
        },
        unit: {
            type: String,
            required: [true, "Unit is required"],
            trim: true,
        },
        stock: {
            type: Number,
            required: [true, "Stock is required"],
            default: 0,
            min: [0, "Stock cannot be negative"],
        },
        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vendor",
            required: true
        },
        costPrice: {
            type: Number,
            required: [true, "Cost Price is required"],
            default: 0,
            min: [0, "Cost Price cannot be negative"],
        },
        reorderPoint: {
            type: Number,
            default: 10,
            min: [0, "Reorder point cannot be negative"],
        },
        minStock: {
            type: Number,
            default: 5,
            min: [0, "Minimum stock cannot be negative"],
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("RawMaterial", rawMaterialSchema);
