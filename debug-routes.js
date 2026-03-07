const express = require("express");
const request = require("supertest");
const app = express();

// Mock dependencies if needed, or just load the real controller
try {
    const productionRoutes = require("./src/routes/productionRoutes");
    app.use(express.json());
    app.use("/api/production", productionRoutes);

    async function debugRoutes() {
        console.log("Debugging Production Routes...");

        // Test GET /api/production/bom
        const res = await request(app).get("/api/production/bom");
        console.log("GET /api/production/bom status:", res.status);
        if (res.status === 500) console.log("Error Body:", res.body);

        // Test POST /api/production/bom
        const resPost = await request(app).post("/api/production/bom").send({
            productId: "65e8a7e0f3e3a4e2a8e8e8e8",
            components: []
        });
        console.log("POST /api/production/bom status:", resPost.status);
        if (resPost.status === 500) console.log("Error Body:", resPost.body);

        process.exit(0);
    }

    debugRoutes();
} catch (err) {
    console.error("Error loading routes/controller:", err);
    process.exit(1);
}
