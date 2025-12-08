const db = require('./database');
const bcrypt = require('bcrypt');

const seedData = async () => {
    // Seed Users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    db.run(`INSERT OR IGNORE INTO users (name, email, password, role, phone) VALUES 
        ('Admin User', 'admin@pickle.com', ?, 'admin', '9999999999'),
        ('Test User', 'user@example.com', ?, 'user', '8888888888')`,
        [adminPassword, userPassword],
        (err) => {
            if (err) console.error('Error seeding users:', err);
            else console.log('Users seeded.');
        }
    );

    // Seed Products
    const products = [
        {
            title: "Mango Pickle (Homestyle)",
            category: "Pickles",
            price: 249.00,
            stock: 120,
            description: "Tangy, spicy home-style mango pickle made using traditional recipe. No preservatives.",
            ingredients: "Raw Mango, Mustard Oil, Salt, Spices",
            images: JSON.stringify(["/images/products/mango-1.jpg"]),
            variants: JSON.stringify([
                { weight: '250g', price: 249.00 },
                { weight: '500g', price: 450.00 },
                { weight: '1kg', price: 850.00 }
            ]),
            sku: "MP-250"
        },
        {
            title: "Lemon Pickle (Sweet & Sour)",
            category: "Pickles",
            price: 220.00,
            stock: 80,
            description: "A delightful blend of sweet and sour lemons, aged to perfection.",
            ingredients: "Lemon, Sugar, Salt, Spices",
            images: JSON.stringify(["/images/products/lemon-1.jpg"]),
            variants: JSON.stringify([
                { weight: '250g', price: 220.00 },
                { weight: '500g', price: 400.00 },
                { weight: '1kg', price: 750.00 }
            ]),
            sku: "LP-250"
        },
        {
            title: "Garlic Chutney",
            category: "Chutneys",
            price: 180.00,
            stock: 50,
            description: "Spicy and aromatic garlic chutney, perfect side for rotis.",
            ingredients: "Garlic, Red Chili, Oil, Salt",
            images: JSON.stringify(["/images/products/garlic-1.jpg"]),
            variants: JSON.stringify([
                { weight: '200g', price: 180.00 },
                { weight: '400g', price: 340.00 }
            ]),
            sku: "GC-200"
        },
        {
            title: "Mixed Vegetable Pickle",
            category: "Pickles",
            price: 260.00,
            stock: 100,
            description: "Crunchy mixed vegetables pickled in mustard oil.",
            ingredients: "Carrot, Cauliflower, Turnip, Spices, Oil",
            images: JSON.stringify(["/images/products/mix-1.jpg"]),
            variants: JSON.stringify([
                { weight: '250g', price: 260.00 },
                { weight: '500g', price: 480.00 },
                { weight: '1kg', price: 900.00 }
            ]),
            sku: "MV-250"
        },
        {
            title: "Gongura Pickle",
            category: "Pickles",
            price: 280.00,
            stock: 60,
            description: "Traditional Andhra style Gongura pickle.",
            ingredients: "Gongura leaves, Tamarind, Spices, Oil",
            images: JSON.stringify(["/images/products/gongura-1.jpg"]),
            variants: JSON.stringify([
                { weight: '250g', price: 280.00 },
                { weight: '500g', price: 520.00 },
                { weight: '1kg', price: 950.00 }
            ]),
            sku: "GP-250"
        },
        {
            title: "Peanut Podi (Spicy Powder)",
            category: "Ready-to-Eat",
            price: 150.00,
            stock: 200,
            description: "Roasted peanut powder with spices, great with rice and ghee.",
            ingredients: "Peanuts, Red Chili, Garlic, Salt",
            images: JSON.stringify(["/images/products/peanut-1.jpg"]),
            variants: JSON.stringify([
                { weight: '200g', price: 150.00 },
                { weight: '400g', price: 280.00 }
            ]),
            sku: "PP-200"
        }
    ];

    const stmt = db.prepare(`INSERT INTO products (title, category, price, stock, description, ingredients, images, variants, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    // Check if products exist to avoid duplicates on re-run (simple check)
    db.get("SELECT count(*) as count FROM products", (err, row) => {
        if (row.count === 0) {
            products.forEach(p => {
                stmt.run(p.title, p.category, p.price, p.stock, p.description, p.ingredients, p.images, p.variants, p.sku);
            });
            stmt.finalize();
            console.log('Products seeded.');
        } else {
            console.log('Products already exist, skipping seed.');
        }
    });
};

// Wait a bit for DB init then seed
setTimeout(seedData, 1000);
