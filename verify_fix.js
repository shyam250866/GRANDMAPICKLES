const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body || '{}') }));
        });
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
    });
}

async function run() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginData = JSON.stringify({ email: 'admin@pickle.com', password: 'admin123' });
        const loginRes = await request({
            hostname: 'localhost',
            port: 3001,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
        }, loginData);

        if (loginRes.statusCode !== 200) {
            console.error('Login failed:', loginRes.body);
            process.exit(1);
        }
        const token = loginRes.body.token;
        console.log('Login successful, token:', token.substring(0, 10) + '...');

        // 2. Create Product (Missing optional fields)
        console.log('Creating product...');
        const productData = JSON.stringify({
            title: "Verification Product",
            category: "Pickles",
            price: 150,
            stock: 20,
            description: "Test description"
            // Missing: sku, ingredients, variants
        });

        const productRes = await request({
            hostname: 'localhost',
            port: 3001,
            path: '/api/products',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': productData.length,
                'Authorization': `Bearer ${token}`
            }
        }, productData);

        if (productRes.statusCode === 201) {
            console.log('Verification Success: Product created successfully!');
            console.log('Response:', productRes.body);
        } else {
            console.error('Verification Failed:', productRes.body);
            process.exit(1);
        }

    } catch (err) {
        console.error('Script Error:', err);
    }
}

run();
