const mongoose = require("mongoose");

const productIngredientSchema = new mongoose.Schema(
    {
        rawMaterial: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RawMaterial",
            required: [true, "Raw Material reference is required"],
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [0, "Quantity cannot be negative"],
        },
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: [true, "Category is required"],
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"],
        },
        status: {
            type: String,
            enum: ["Active", "Inactive", "Low Stock", "Out of Stock", "Available"],
            default: "Available"
        },
        ingredients: [
            {
                rawMaterial: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "RawMaterial",
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                }
            }
        ],
        totalCostOfGoods: {
            type: Number,
            default: 0,
            min: [0, "Total Cost of Goods cannot be negative"],
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Product", productSchema);
