const express = require('express');
const crypto = require('crypto');
const Order = require('../models/Order');
const { requireAuth } = require('../middleware/auth');
const { isValidId, sendError } = require('../utils');

const router = express.Router();

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  const Razorpay = require('razorpay');
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

function signatureMatches(razorpayOrderId, razorpayPaymentId, signature) {
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function loadOwnPendingOrder(req, res, orderId) {
  if (!isValidId(orderId)) {
    res.status(404).json({ success: false, message: 'Order not found.' });
    return null;
  }
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found.' });
    return null;
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403).json({ success: false, message: 'You do not have permission for this action.' });
    return null;
  }
  if (order.payment?.status === 'paid') {
    res.status(400).json({ success: false, message: 'This order is already paid.' });
    return null;
  }
  if (order.status !== 'PENDING') {
    res.status(400).json({ success: false, message: 'Only pending orders can be paid.' });
    return null;
  }
  return order;
}

// POST /api/payments/create-order
// Creates (or reuses) a Razorpay order for a NightPod order that is PENDING
router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay)
      return res.status(503).json({ success: false, message: 'Payment gateway is not configured on the server.' });

    const { orderId } = req.body ?? {};
    if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required.' });

    const order = await loadOwnPendingOrder(req, res, orderId);
    if (!order) return;

    // Razorpay amount is in paise (1 INR = 100 paise). Reuse an open Razorpay order on retries.
    const amount = Math.round(order.totalAmount * 100);
    let rzpOrderId = order.payment?.razorpayOrderId;
    if (!rzpOrderId) {
      const rzpOrder = await razorpay.orders.create({ amount, currency: 'INR', receipt: order._id.toString() });
      rzpOrderId = rzpOrder.id;
      await Order.updateOne({ _id: order._id }, { $set: { 'payment.razorpayOrderId': rzpOrderId } });
    }

    res.json({
      success: true,
      data: {
        razorpayOrderId: rzpOrderId,
        amount,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order._id.toString(),
        totalAmount: order.totalAmount,
      },
    });
  } catch (err) {
    sendError(res, err, 'create payment order error');
  }
});

// POST /api/payments/verify
// Verifies Razorpay payment signature and marks order as paid and CONFIRMED
router.post('/verify', requireAuth, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body ?? {};
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !orderId)
      return res.status(400).json({ success: false, message: 'razorpayOrderId, razorpayPaymentId, razorpaySignature and orderId are required.' });

    if (!process.env.RAZORPAY_KEY_SECRET)
      return res.status(503).json({ success: false, message: 'Payment gateway is not configured on the server.' });

    if (!signatureMatches(razorpayOrderId, razorpayPaymentId, razorpaySignature))
      return res.status(400).json({ success: false, message: 'Payment verification failed. Signature mismatch.' });

    const order = await loadOwnPendingOrder(req, res, orderId);
    if (!order) return;
    if (order.payment?.razorpayOrderId !== razorpayOrderId)
      return res.status(400).json({ success: false, message: 'This payment does not belong to this order.' });

    const updated = await Order.findOneAndUpdate(
      { _id: order._id, status: 'PENDING', 'payment.status': { $ne: 'paid' } },
      {
        $set: {
          status: 'CONFIRMED',
          'payment.status': 'paid',
          'payment.razorpayPaymentId': razorpayPaymentId,
          'payment.paidAt': new Date(),
        },
        $push: { statusHistory: { status: 'CONFIRMED', note: `Paid via Razorpay (${razorpayPaymentId})`, at: new Date() } },
      },
      { new: true },
    );
    if (!updated) return res.status(409).json({ success: false, message: 'This order changed meanwhile. Please refresh.' });

    res.json({ success: true, data: updated });
  } catch (err) {
    sendError(res, err, 'verify payment error');
  }
});

module.exports = router;
