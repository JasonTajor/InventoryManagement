const mongoose = require('mongoose');
const Order = require('./src/models/Order');
const Product = require('./src/models/Product');
const RawMaterial = require('./src/models/RawMaterial');

async function debugProduction() {
    try {
        await mongoose.connect('mongodb://localhost:27017/inventory_db');

        const products = await Product.find().populate('ingredients.rawMaterial');
        console.log('--- PRODUCTS & INGREDIENTS ---');
        products.forEach(p => {
            console.log(`Product: ${p.name}, Ingredients Count: ${p.ingredients?.length || 0}`);
            if (p.ingredients) {
                p.ingredients.forEach(i => {
                    console.log(`  - RM: ${i.rawMaterial?.name || 'MISSING'}, Qty: ${i.quantity}`);
                });
            }
        });

        const pendingOrders = await Order.find({
            status: { $in: ["Pending", "Preparing", "Packing", "Ready", "On Hold"] }
        }).populate('items.product');

        console.log('\n--- PENDING ORDERS ---');
        console.log('Total pending orders:', pendingOrders.length);
        pendingOrders.forEach(o => {
            console.log(`Order ID: ${o._id}, Status: ${o.status}`);
            o.items.forEach(item => {
                console.log(`  - Item: ${item.product?.name || 'MISSING PRODUCT'}, Qty: ${item.quantity}`);
            });
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

debugProduction();
