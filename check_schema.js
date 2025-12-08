const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'data/ecommerce.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.all("PRAGMA table_info(products)", (err, rows) => {
        if (err) {
            console.error("Error:", err.message);
            return;
        }
        console.log("Columns in products table:");
        rows.forEach(row => console.log(`- ${row.name} (${row.type})`));
    });
});
