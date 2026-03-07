const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function verifyOrderSystem() {
    console.log('--- Starting Ordering System Verification ---');

    try {
        // 1. Fetch products to get a valid product ID
        console.log('1. Fetching products...');
        const productsRes = await axios.get(`${API_BASE_URL}/products`);
        const products = productsRes.data;

        if (products.length === 0) {
            console.error('No products found in database. Please add a product first.');
            return;
        }

        const testProduct = products[0];
        console.log(`Using product for test: ${testProduct.name} (${testProduct._id})`);

        // 2. Create an order
        console.log('\n2. Creating a test order...');
        const orderData = {
            customerName: "Test User",
            contactNumber: "09123456789",
            deliveryAddress: "123 Muffin Lane, Cupcake City",
            deliveryDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            items: [
                {
                    product: testProduct._id,
                    quantity: 2,
                    priceAtOrder: testProduct.price
                }
            ]
        };

        const createRes = await axios.post(`${API_BASE_URL}/orders`, orderData);
        const newOrder = createRes.data;
        console.log('Order created successfully:', newOrder._id);
        console.log('Total Amount:', newOrder.totalAmount);

        // 3. Fetch all orders
        console.log('\n3. Fetching all orders...');
        const ordersRes = await axios.get(`${API_BASE_URL}/orders`);
        console.log(`Found ${ordersRes.data.length} orders total.`);

        // 4. Update order status
        console.log('\n4. Updating order status to "Preparing"...');
        const updateRes = await axios.patch(`${API_BASE_URL}/orders/${newOrder._id}/status`, {
            status: 'Preparing'
        });
        console.log('Order status updated:', updateRes.data.status);

        console.log('\n--- Verification Successful! ---');
    } catch (error) {
        console.error('\n--- Verification Failed! ---');
        if (error.response) {
            console.error('Data:', error.response.data);
            console.error('Status:', error.response.status);
        } else {
            console.error('Error Message:', error.message);
        }
    }
}

verifyOrderSystem();
