const Product = require("../models/Product");
const RawMaterial = require("../models/RawMaterial");

// Helper to calculate potential stock for a product
const calculatePotentialStock = (ingredients) => {
    if (!ingredients || ingredients.length === 0) return 0;

    let minStock = Infinity;
    let hasValidIngredients = false;

    for (const ing of ingredients) {
        if (ing.rawMaterial && ing.rawMaterial.stock !== undefined) {
            hasValidIngredients = true;
            const possibleBuilds = Math.floor(ing.rawMaterial.stock / ing.quantity);
            minStock = Math.min(minStock, possibleBuilds);
        }
    }

    return hasValidIngredients ? (minStock === Infinity ? 0 : minStock) : 0;
};

// Helper to format product with dynamic status and potential stock
const formatProduct = (product) => {
    const p = product.toObject ? product.toObject() : product;
    const potentialStock = calculatePotentialStock(p.ingredients);

    let status = p.status;
    if (potentialStock === 0) {
        status = "Out of Stock";
    } else if (potentialStock < 10) {
        status = "Low Stock";
    } else {
        status = "Available";
    }

    return {
        ...p,
        potentialStock,
        stock: potentialStock, // Backward compatibility for frontend
        status
    };
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Public
exports.createProduct = async (req, res) => {
    try {
        const { name, category, price, status, ingredients } = req.body;

        let totalCostOfGoods = 0;
        if (ingredients && ingredients.length > 0) {
            for (const ingredient of ingredients) {
                const rm = await RawMaterial.findById(ingredient.rawMaterial);
                if (rm) {
                    totalCostOfGoods += (rm.costPrice || 0) * ingredient.quantity;
                }
            }
        }

        const product = new Product({
            name,
            category,
            price,
            status,
            ingredients,
            totalCostOfGoods
        });

        const savedProduct = await product.save();
        const populatedProduct = await Product.findById(savedProduct._id)
            .populate("category")
            .populate("ingredients.rawMaterial");

        res.status(201).json(formatProduct(populatedProduct));

    } catch (error) {
        console.error("ERROR:", error);
        res.status(500).json({
            message: "Server error creating product",
            error: error.message
        });
    }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find()
            .populate("category")
            .populate("ingredients.rawMaterial")
            .sort({ createdAt: -1 });

        const formattedProducts = products.map(formatProduct);
        res.status(200).json(formattedProducts);
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ message: "Server error fetching products", error: error.message });
    }
};

// @desc    Get a specific product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate("category")
            .populate("ingredients.rawMaterial");

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(formatProduct(product));
    } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).json({ message: "Server error fetching product", error: error.message });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public
exports.updateProduct = async (req, res) => {
    try {
        const { name, category, price, status, ingredients } = req.body;

        let totalCostOfGoods = 0;
        if (ingredients && ingredients.length > 0) {
            for (const ingredient of ingredients) {
                const rm = await RawMaterial.findById(ingredient.rawMaterial);
                if (rm) {
                    totalCostOfGoods += (rm.costPrice || 0) * ingredient.quantity;
                }
            }
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, category, price, status, ingredients, totalCostOfGoods },
            { new: true, runValidators: true }
        )
            .populate("category")
            .populate("ingredients.rawMaterial");

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(formatProduct(updatedProduct));
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ message: "Server error updating product", error: error.message });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Public
exports.deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Server error deleting product", error: error.message });
    }
};
