const express = require('express');
const Product = require('../models/Product');
const { requireAuth, requireRole } = require('../middleware/auth');
const { escapeRegex, validateIdParam, sendError } = require('../utils');

const router = express.Router();
router.param('id', validateIdParam('Product'));

function buildFilter(query, includeInactive = false) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;
  if (typeof query.search === 'string' && query.search.trim())
    filter.name = { $regex: escapeRegex(query.search.trim().slice(0, 80)), $options: 'i' };
  if (typeof query.category === 'string' && query.category) filter.category = query.category;
  return filter;
}

// GET /api/products  — active products visible to everyone logged in
router.get('/', requireAuth, async (req, res) => {
  try {
    const products = await Product.find(buildFilter(req.query)).sort({ name: 1 });
    res.json({ success: true, data: products });
  } catch (err) {
    sendError(res, err, 'list products error');
  }
});

// GET /api/products/admin/all  — all products including inactive (admin only)
router.get('/admin/all', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const products = await Product.find(buildFilter(req.query, true)).sort({ name: 1 });
    res.json({ success: true, data: products });
  } catch (err) {
    sendError(res, err, 'admin list products error');
  }
});

// GET /api/products/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (err) {
    sendError(res, err, 'get product error');
  }
});

// POST /api/products  — create (admin only)
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { name, description, category, price, stockQuantity, imageEmoji, image, ageSuitability, warnings, expiryDate } = req.body;
    if (!name || !description || !category || price === undefined || stockQuantity === undefined)
      return res.status(400).json({ success: false, message: 'name, description, category, price and stockQuantity are required.' });

    const product = await Product.create({
      name, description, category,
      price: Number(price),
      stockQuantity: Number(stockQuantity),
      imageEmoji: imageEmoji ?? '',
      image: image ?? '',
      ageSuitability: ageSuitability ?? '',
      warnings: warnings ?? '',
      expiryDate: expiryDate ?? '',
    });
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    sendError(res, err, 'create product error');
  }
});

// PUT /api/products/:id  — update (admin only)
router.put('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const allowed = ['name', 'description', 'category', 'price', 'stockQuantity', 'imageEmoji', 'image', 'ageSuitability', 'warnings', 'expiryDate', 'isActive'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    if (update.price !== undefined) update.price = Number(update.price);
    if (update.stockQuantity !== undefined) update.stockQuantity = Number(update.stockQuantity);

    const product = await Product.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (err) {
    sendError(res, err, 'update product error');
  }
});

// DELETE /api/products/:id  — delete (admin only). Past orders keep their own copy of name and price.
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: null });
  } catch (err) {
    sendError(res, err, 'delete product error');
  }
});

module.exports = router;
