const axios = require('axios');

const API_URL = 'http://localhost:5000/api/categories';

async function runTests() {
    try {
        console.log('--- Starting Category API Tests ---');

        // 1. Create Category
        console.log('\n1. Creating Category "Electronics"...');
        const createRes = await axios.post(API_URL, {
            name: 'Electronics',
            description: 'Electronic gadgets and components'
        });
        const categoryId = createRes.data._id;
        console.log('Created:', createRes.data);

        // 2. Get All Categories
        console.log('\n2. Fetching all categories...');
        const getAllRes = await axios.get(API_URL);
        console.log('Total Categories:', getAllRes.data.length);

        // 3. Get Category by ID
        console.log(`\n3. Fetching category with ID: ${categoryId}...`);
        const getByIdRes = await axios.get(`${API_URL}/${categoryId}`);
        console.log('Fetched:', getByIdRes.data);

        // 4. Update Category
        console.log(`\n4. Updating category ${categoryId}...`);
        const updateRes = await axios.put(`${API_URL}/${categoryId}`, {
            name: 'Computing',
            description: 'Computers and accessories',
            status: 'Active'
        });
        console.log('Updated:', updateRes.data);

        // 5. Delete Category
        console.log(`\n5. Deleting category ${categoryId}...`);
        const deleteRes = await axios.delete(`${API_URL}/${categoryId}`);
        console.log('Delete Response:', deleteRes.data);

        // 6. Verify Deletion
        console.log('\n6. Verifying deletion...');
        try {
            await axios.get(`${API_URL}/${categoryId}`);
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log('Success: Category not found after deletion.');
            } else {
                throw error;
            }
        }

        console.log('\n--- All Tests Passed Successfully ---');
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

runTests();
