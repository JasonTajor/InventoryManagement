require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const rawMaterialRoutes = require("./src/routes/rawMaterialRoutes");
const productRoutes = require("./src/routes/productRoutes");
const vendorRoutes = require("./src/routes/vendorRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const productionRoutes = require("./src/routes/productionRoutes");
const stockRoutes = require("./src/routes/stockRoutes");
const replenishmentRoutes = require("./src/routes/replenishmentRoutes");
const stockMovementRoutes = require("./src/routes/stockMovementRoutes");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/raw-materials", rawMaterialRoutes);
app.use("/api/products", productRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/production", productionRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/replenishment", replenishmentRoutes);
app.use("/api/stock-movements", stockMovementRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});