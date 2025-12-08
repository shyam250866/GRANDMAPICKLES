const db = require('./src/models/database');

setTimeout(() => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) {
            console.error(err);
        } else {
            console.log("Products found:", rows.length);
            if (rows.length > 0) {
                console.log("First product variants:", rows[0].variants);
            }
        }
    });
}, 1000);
