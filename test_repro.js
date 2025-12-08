const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE test (val TEXT, price REAL NOT NULL)");

    console.log("1. Insert undefined into TEXT...");
    db.run("INSERT INTO test (val, price) VALUES (?, ?)", [undefined, 10], function (err) {
        if (err) console.log("Error 1:", err.message);
        else console.log("Success 1");
    });

    console.log("2. Insert NaN into REAL NOT NULL...");
    db.run("INSERT INTO test (val, price) VALUES (?, ?)", ['test', NaN], function (err) {
        if (err) console.log("Error 2:", err.message);
        else console.log("Success 2");
    });

    db.each("SELECT val, typeof(val) as t, price, typeof(price) as tp FROM test", (err, row) => {
        console.log("Row:", row);
    });
});
