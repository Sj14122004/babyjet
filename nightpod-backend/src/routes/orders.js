const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireAuth, requireRole } = require('../middleware/auth');
const { TRANSITIONS, MAX_PER_ITEM, isValidId, validateIdParam, sendError } = require('../utils');

const router = express.Router();
router.param('id', validateIdParam('Order'));

const STATUSES = Object.keys(TRANSITIONS);
const RESTOCK_ON = ['REJECTED', 'CANCELLED'];

const isText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

async function restock(items) {
  for (const item of items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stockQuantity: item.quantity } });
  }
}

/**
 * Moves an order from `from` to `to` only if nobody changed it meanwhile, so two
 * admins (or a parent and an admin) can never both cancel and restock twice.
 */
async function transition(order, to, note) {
  return Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: { status: to }, $push: { statusHistory: { status: to, note: note ?? '', at: new Date() } } },
    { new: true },
  );
}

// GET /api/orders/mine  — parent's own orders
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    sendError(res, err, 'my orders error');
  }
});

// GET /api/orders  — all orders (admin only), optional ?status=
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { status } = req.query;
    if (status !== undefined && !STATUSES.includes(status))
      return res.status(400).json({ success: false, message: `status must be one of: ${STATUSES.join(', ')}` });
    const orders = await Order.find(status ? { status } : {})
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    sendError(res, err, 'all orders error');
  }
});

// POST /api/orders  — create order (parent)
router.post('/', requireAuth, async (req, res) => {
  try {
    const { items, deliveryAddress, contactPhone, fulfillment, notes } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ success: false, message: 'At least one item is required.' });
    if (!isText(deliveryAddress, 500) || !isText(contactPhone, 20) || !fulfillment)
      return res.status(400).json({ success: false, message: 'deliveryAddress, contactPhone and fulfillment are required.' });
    if (!['delivery', 'pickup'].includes(fulfillment))
      return res.status(400).json({ success: false, message: 'fulfillment must be delivery or pickup.' });
    if (notes !== undefined && (typeof notes !== 'string' || notes.length > 500))
      return res.status(400).json({ success: false, message: 'notes must be text of at most 500 characters.' });

    // Validate and merge duplicate lines so one product cannot bypass the stock check.
    const wanted = new Map();
    for (const item of items) {
      const { productId, quantity } = item ?? {};
      if (!isValidId(productId))
        return res.status(400).json({ success: false, message: 'Each item needs a valid productId.' });
      if (!Number.isInteger(quantity) || quantity < 1)
        return res.status(400).json({ success: false, message: 'Each item quantity must be a whole number of at least 1.' });
      wanted.set(productId, (wanted.get(productId) ?? 0) + quantity);
    }
    if ([...wanted.values()].some((q) => q > MAX_PER_ITEM))
      return res.status(400).json({ success: false, message: `You can request at most ${MAX_PER_ITEM} of each item.` });

    // Reserve stock atomically; undo what was reserved if any line fails.
    const resolvedItems = [];
    let totalAmount = 0;
    for (const [productId, quantity] of wanted) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, isActive: true, stockQuantity: { $gte: quantity } },
        { $inc: { stockQuantity: -quantity } },
        { new: true },
      );
      if (!product) {
        await restock(resolvedItems);
        const existing = await Product.findById(productId);
        const message = !existing
          ? `Product ${productId} not found.`
          : !existing.isActive
            ? `${existing.name} is no longer available.`
            : `Not enough stock for ${existing.name}.`;
        return res.status(400).json({ success: false, message });
      }
      resolvedItems.push({
        product: product._id.toString(),
        name: product.name,
        imageEmoji: product.imageEmoji,
        quantity,
        unitPrice: product.price,
      });
      totalAmount += product.price * quantity;
    }

    let order;
    try {
      order = await Order.create({
        user: req.user._id,
        items: resolvedItems,
        fulfillment,
        deliveryAddress: deliveryAddress.trim(),
        contactPhone: contactPhone.trim(),
        notes: notes ?? '',
        totalAmount,
        status: 'PENDING',
        statusHistory: [{ status: 'PENDING', at: new Date() }],
      });
    } catch (err) {
      await restock(resolvedItems);
      throw err;
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    sendError(res, err, 'create order error');
  }
});

// GET /api/orders/:id  — get single order (parent sees own, admin sees all)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    let query = Order.findById(req.params.id);
    if (req.user.role === 'admin') query = query.populate('user', 'name email phone');
    const order = await query;
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'You do not have permission for this action.' });
    res.json({ success: true, data: order });
  } catch (err) {
    sendError(res, err, 'get order error');
  }
});

// PATCH /api/orders/:id/cancel  — parent cancels own PENDING order
router.patch('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'You do not have permission for this action.' });
    if (order.status !== 'PENDING')
      return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled.' });

    const updated = await transition(order, 'CANCELLED');
    if (!updated) return res.status(409).json({ success: false, message: 'This request changed meanwhile. Please refresh.' });
    await restock(order.items);
    res.json({ success: true, data: updated });
  } catch (err) {
    sendError(res, err, 'cancel order error');
  }
});

// PATCH /api/orders/:id/status  — admin updates order status
router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { status, note } = req.body ?? {};
    if (!status || !STATUSES.includes(status))
      return res.status(400).json({ success: false, message: `status must be one of: ${STATUSES.join(', ')}` });
    if (note !== undefined && (typeof note !== 'string' || note.length > 500))
      return res.status(400).json({ success: false, message: 'note must be text of at most 500 characters.' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (TRANSITIONS[order.status].length === 0)
      return res.status(400).json({ success: false, message: 'This request is already in a final state.' });
    if (!TRANSITIONS[order.status].includes(status))
      return res.status(400).json({ success: false, message: `A ${order.status} request cannot move to ${status}.` });

    const updated = await transition(order, status, note);
    if (!updated) return res.status(409).json({ success: false, message: 'This request changed meanwhile. Please refresh.' });
    if (RESTOCK_ON.includes(status)) await restock(order.items);

    await updated.populate('user', 'name email phone');
    res.json({ success: true, data: updated });
  } catch (err) {
    sendError(res, err, 'update order status error');
  }
});

module.exports = router;
