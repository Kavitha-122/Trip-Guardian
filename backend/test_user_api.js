import axios from 'axios';

const API_URL = 'https://nonumbilical-unintelligibly-sarita.ngrok-free.dev/api/admin';

async function testAdminAPI() {
    try {
        console.log('1. Registering Test Admin...');
        const adminData = {
            name: 'Test Admin',
            email: `testadmin_${Date.now()}@example.com`,
            password: 'password123',
            accessCode: 'ADMIN123' // Default master code from controller
        };

        const registerRes = await axios.post(`${API_URL}/register`, adminData);
        const token = registerRes.data.token;
        console.log('   -> Admin registered. Token received.');

        console.log('2. Fetching Users...');
        try {
            const usersRes = await axios.get(`${API_URL}/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log(`   -> Success! HTTP ${usersRes.status}`);
            console.log(`   -> Data type: ${Array.isArray(usersRes.data) ? 'Array' : typeof usersRes.data}`);
            console.log(`   -> Users count: ${usersRes.data.length}`);
            if (usersRes.data.length > 0) {
                console.log('   -> First user sample:', usersRes.data[0].name);
            }
        } catch (fetchErr) {
            console.error('   -> FAILED to fetch users:', fetchErr.response ? fetchErr.response.data : fetchErr.message);
        }

    } catch (err) {
        console.error('Test Failed:', err.response ? err.response.data : err.message);
    }
}

testAdminAPI();
