const db = require('./src/models/database');
const bcrypt = require('bcrypt');

async function createAdmin() {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    db.run(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        ['Admin', 'admin@example.com', hashedPassword, 'admin'],
        function (err) {
            if (err) {
                console.log('Error creating admin (might already exist):', err.message);
            } else {
                console.log('Admin created with ID:', this.lastID);
            }
        }
    );
}

createAdmin();
