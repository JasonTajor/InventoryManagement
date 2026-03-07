const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function verify() {
    try {
        console.log("--- Starting Production Workflow Verification ---");

        // 1. Get Categories to use a valid one
        const catsRes = await axios.get(`${API_URL}/categories`);
        const categoryId = catsRes.data[0]._id;
        console.log("Using Category:", catsRes.data[0].name);

        // 2. Get Vendors to use a valid one
        const vendorsRes = await axios.get(`${API_URL}/vendors`);
        const vendorId = vendorsRes.data[0]._id;
        console.log("Using Vendor:", vendorsRes.data[0].name);

        // 3. Create a Raw Material
        const rmRes = await axios.post(`${API_URL}/raw-materials`, {
            name: "MRP Test Flour",
            unit: "kg",
            stock: 10,
            vendor: vendorId,
            costPrice: 50
        });
        const materialId = rmRes.data._id;
        console.log("Created Raw Material:", rmRes.data.name, "Stock: 10");

        // 4. Create a Product
        const prodRes = await axios.post(`${API_URL}/products`, {
            name: "MRP Test Bread",
            category: categoryId,
            price: 15,
            stock: 0,
            status: "Available",
            ingredients: [{ rawMaterial: materialId, quantity: 1 }]
        });
        const productId = prodRes.data._id;
        console.log("Created Product:", prodRes.data.name);

        // 5. Create a BOM
        const bomRes = await axios.post(`${API_URL}/production/bom`, {
            productId: productId,
            components: [
                { materialId: materialId, quantityNeeded: 2 } // 2kg per bread
            ]
        });
        console.log("Created BOM for product");

        // 6. Create a Pending Order
        const orderRes = await axios.post(`${API_URL}/production/order`, {
            productId: productId,
            quantity: 10 // Need 10 breads -> Need 20kg flour
        });
        console.log("Created Pending Order for 10 units");

        // 7. Get MRP Report
        const mrpRes = await axios.get(`${API_URL}/production/mrp`);
        const flourRequirement = mrpRes.data.find(item => item.name === "MRP Test Flour");

        console.log("MRP Result for Flour:", flourRequirement);

        // Verification Logic:
        // Needed: 10 units * 2 kg = 20 kg
        // Available: 10 kg
        // Shortage: 10 kg
        if (flourRequirement && flourRequirement.required === 20 && flourRequirement.toPurchase === 10) {
            console.log("SUCCESS: MRP calculation is correct.");
        } else {
            console.error("FAILURE: MRP calculation mismatch.");
        }

        console.log("--- Verification Complete ---");
    } catch (error) {
        console.error("Verification failed:", error.response?.data || error.message);
    }
}

verify();
