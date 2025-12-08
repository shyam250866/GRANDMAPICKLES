const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Create Order (Checkout)
router.post('/checkout', authenticateToken, (req, res) => {
    const { items, shipping_address, payment_method, total_amount } = req.body;
    const user_id = req.user.id;

    // In a real app, verify stock and prices here again!

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        db.run(`INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, status) VALUES (?, ?, ?, ?, 'Pending')`,
            [user_id, total_amount, shipping_address, payment_method],
            function (err) {
                if (err) {
                    db.run("ROLLBACK");
                    return res.status(500).json({ error: err.message });
                }
                const orderId = this.lastID;

                const stmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)`);
                items.forEach(item => {
                    stmt.run(orderId, item.id, item.quantity, item.price);
                });
                stmt.finalize(err => {
                    if (err) {
                        db.run("ROLLBACK");
                        return res.status(500).json({ error: err.message });
                    }
                    db.run("COMMIT");
                    res.status(201).json({ message: 'Order placed successfully', orderId });
                });
            }
        );
    });
});

// Get My Orders
router.get('/my-orders', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get All Orders (Admin)
router.get('/admin', authenticateToken, isAdmin, (req, res) => {
    db.all(`SELECT orders.*, users.name as user_name FROM orders JOIN users ON orders.user_id = users.id ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Update Order Status (Admin)
router.put('/:id/status', authenticateToken, isAdmin, (req, res) => {
    const { status } = req.body;
    db.run(`UPDATE orders SET status = ? WHERE id = ?`, [status, req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Order status updated' });
    });
});

module.exports = router;
