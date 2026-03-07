const mongoose = require('mongoose');
const Order = require('./src/models/Order');

async function checkOrders() {
    try {
        await mongoose.connect('mongodb://localhost:27017/inventory_db');
        const orders = await Order.find();
        console.log('Total orders:', orders.length);
        orders.forEach(o => {
            console.log(`ID: ${o._id}, Status: ${o.status}, Customer: ${o.customerName}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkOrders();
