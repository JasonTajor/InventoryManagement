const mongoose = require("mongoose");

const bomComponentSchema = new mongoose.Schema(
    {
        materialId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RawMaterial",
            required: [true, "Material reference is required"],
        },
        quantityNeeded: {
            type: Number,
            required: [true, "Quantity needed is required"],
            min: [0, "Quantity cannot be negative"],
        },
    },
    { _id: false }
);

const bomSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product reference is required"],
            unique: true,
        },
        components: [bomComponentSchema],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("BOM", bomSchema);
