const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Image Upload Config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../../public/images/products'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Get All Products
router.get('/', (req, res) => {
    const { category, search } = req.query;
    let query = "SELECT * FROM products";
    let params = [];

    if (category) {
        query += " WHERE category = ?";
        params.push(category);
    }

    if (search) {
        query += category ? " AND" : " WHERE";
        query += " (title LIKE ? OR description LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Parse images JSON
        const products = rows.map(p => ({
            ...p,
            images: JSON.parse(p.images || '[]'),
            variants: JSON.parse(p.variants || '[]')
        }));
        res.json(products);
    });
});

// Get Single Product
router.get('/:id', (req, res) => {
    db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ message: 'Product not found' });
        row.images = JSON.parse(row.images || '[]');
        row.variants = JSON.parse(row.variants || '[]');
        res.json(row);
    });
});

// Create Product (Admin)
router.post('/', authenticateToken, isAdmin, upload.array('images', 5), (req, res) => {
    let { title, category, price, stock, description, ingredients, sku, variants } = req.body;
    const images = req.files ? JSON.stringify(req.files.map(f => `/images/products/${f.filename}`)) : '[]';

    // Validate and Sanitize Inputs
    price = parseFloat(price);
    stock = parseInt(stock);
    if (!ingredients) ingredients = null;
    if (!sku) sku = null;
    if (!description) description = null;
    if (!variants) variants = '[]';

    if (isNaN(price) || isNaN(stock)) {
        return res.status(400).json({ error: 'Invalid price or stock value' });
    }

    db.run(`INSERT INTO products (title, category, price, stock, description, ingredients, images, variants, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, category, price, stock, description, ingredients, images, variants, sku],
        function (err) {
            if (err) {
                console.error('Error creating product:', err);
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: this.lastID, message: 'Product created' });
        }
    );
});

// Update Product (Admin)
router.put('/:id', authenticateToken, isAdmin, (req, res) => {
    const { title, category, price, stock, description, ingredients, sku, variants } = req.body;
    // Note: Image update logic is simplified here, usually would handle separate image upload/delete

    db.run(`UPDATE products SET title=?, category=?, price=?, stock=?, description=?, ingredients=?, variants=?, sku=? WHERE id=?`,
        [title, category, price, stock, description, ingredients, variants, sku, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Product updated' });
        }
    );
});

// Delete Product (Admin)
router.delete('/:id', authenticateToken, isAdmin, (req, res) => {
    db.run(`DELETE FROM products WHERE id = ?`, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Product deleted' });
    });
});

module.exports = router;
