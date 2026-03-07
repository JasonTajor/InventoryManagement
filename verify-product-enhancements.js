const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function verifyProductEnhancements() {
    try {
        console.log('--- Starting Product Enhancement Tests ---');

        // 1. Create a Category
        console.log('\n1. Creating a Category...');
        const catRes = await axios.post(`${BASE_URL}/categories`, {
            name: 'Bakery',
            description: 'Baked goods and breads'
        });
        const categoryId = catRes.data._id;
        console.log('Category Created:', catRes.data.name);

        // 2. Create a Vendor (needed for RawMaterial)
        console.log('\n2. Creating a Vendor...');
        const vendorRes = await axios.post(`${BASE_URL}/vendors`, {
            name: 'Global Flour Co',
            contactPerson: 'John Baker',
            email: 'john@globalflour.com',
            phone: '123456789',
            address: '123 Flour St'
        });
        const vendorId = vendorRes.data._id;
        console.log('Vendor Created:', vendorRes.data.name);

        // 3. Create Raw Materials
        console.log('\n3. Creating Raw Materials...');
        const rm1Res = await axios.post(`${BASE_URL}/raw-materials`, {
            name: 'Flour',
            unit: 'kg',
            stock: 100,
            vendor: vendorId,
            costPrice: 50 // 50 per kg
        });
        const rm2Res = await axios.post(`${BASE_URL}/raw-materials`, {
            name: 'Sugar',
            unit: 'kg',
            stock: 50,
            vendor: vendorId,
            costPrice: 60 // 60 per kg
        });
        const rm1Id = rm1Res.data._id;
        const rm2Id = rm2Res.data._id;
        console.log('Raw Materials Created: Flour (50) and Sugar (60)');

        // 4. Create a Product with COGS calculation
        console.log('\n4. Creating a Product with ingredients (2kg Flour, 1kg Sugar)...');
        // Expected cost: (50 * 2) + (60 * 1) = 160
        const prodRes = await axios.post(`${BASE_URL}/products`, {
            name: 'Basic Cake',
            category: categoryId,
            price: 500,
            stock: 10,
            status: 'Available',
            ingredients: [
                { rawMaterial: rm1Id, quantity: 2 },
                { rawMaterial: rm2Id, quantity: 1 }
            ]
        });
        console.log('Product Created:', prodRes.data.name);
        console.log('Calculated Cost (COGS):', prodRes.data.cost);

        if (prodRes.data.cost === 160) {
            console.log('SUCCESS: COGS calculation is correct (160).');
        } else {
            console.error(`FAILURE: Expected cost 160, but got ${prodRes.data.cost}`);
        }

        // 5. Verify Category Population
        console.log('\n5. Verifying Category Population...');
        const getProdRes = await axios.get(`${BASE_URL}/products/${prodRes.data._id}`);
        console.log('Populated Category Name:', getProdRes.data.category ? getProdRes.data.category.name : 'NOT POPULATED');

        if (getProdRes.data.category && getProdRes.data.category.name === 'Bakery') {
            console.log('SUCCESS: Category is correctly linked and populated.');
        } else {
            console.error('FAILURE: Category population failed.');
        }

        console.log('\n--- All Product Enhancement Tests Completed ---');
    } catch (error) {
        console.error('\n--- Test Failed ---');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

verifyProductEnhancements();
