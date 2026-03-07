const axios = require('axios');

const API_URL = 'http://127.0.0.1:5000/api';

async function verify() {
    try {
        console.log("--- Starting Stock API Verification ---");

        // 1. Verify Replenishment List
        console.log("Testing GET /api/replenishment...");
        const repRes = await axios.get(`${API_URL}/replenishment`);
        console.log("Replenishment List Count:", repRes.data.length);
        if (Array.isArray(repRes.data)) {
            console.log("SUCCESS: /api/replenishment returned an array.");
        }

        // 2. Verify Stock Movements History
        console.log("Testing GET /api/stock-movements...");
        const movRes = await axios.get(`${API_URL}/stock-movements`);
        console.log("Stock Movements Count:", movRes.data.length);
        if (Array.isArray(movRes.data)) {
            console.log("SUCCESS: /api/stock-movements returned an array.");
        }

        // 3. Test Manual Adjustment via the new endpoint
        console.log("Testing POST /api/stock-movements (Manual Adjustment)...");
        // We need a valid RawMaterial or Product ID, let's just use the first RM
        const rmRes = await axios.get(`${API_URL}/raw-materials`);
        if (rmRes.data.length > 0) {
            const rmId = rmRes.data[0]._id;
            const adjustRes = await axios.post(`${API_URL}/stock-movements`, {
                itemType: "RawMaterial",
                itemId: rmId,
                quantity: 5,
                changeType: "Addition",
                notes: "Verification test adjustment"
            });
            console.log("Adjustment Result:", adjustRes.data.message);
            if (adjustRes.status === 200) {
                console.log("SUCCESS: Manual adjustment via /api/stock-movements worked.");
            }
        } else {
            console.log("SKIPPING: No raw materials found to test adjustment.");
        }

        console.log("--- Verification Complete ---");
    } catch (error) {
        console.error("Verification failed:", error.response?.data || error.message);
    }
}

verify();
