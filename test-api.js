const http = require('http');

const createRawMaterial = () => {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            name: "Flour",
            unit: "kg",
            stock: 100,
            supplier: "Supplier A"
        });

        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/raw-materials',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, res => {
            let body = '';
            res.on('data', d => { body += d; });
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) resolve(JSON.parse(body));
                else reject(new Error(`Status ${res.statusCode}: ${body}`));
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
};

const createProduct = (rawMaterialId) => {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            name: "Bread",
            category: "Bakery",
            price: 5.99,
            stock: 50,
            status: "active",
            ingredients: [
                {
                    rawMaterial: rawMaterialId,
                    quantity: 2
                }
            ]
        });

        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/products',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, res => {
            let body = '';
            res.on('data', d => { body += d; });
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) resolve(JSON.parse(body));
                else reject(new Error(`Status ${res.statusCode}: ${body}`));
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
};

const runTests = async () => {
    try {
        console.log("Creating Raw Material...");
        const rm = await createRawMaterial();
        console.log("Raw Material Created:", rm);

        console.log("Creating Product...");
        const prod = await createProduct(rm._id);
        console.log("Product Created:", prod);

        console.log("All tests passed successfully.");
    } catch (err) {
        console.error("Test failed:", err);
    }
};

runTests();
