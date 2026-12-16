const mongoose = require('mongoose');

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED'];

const statusEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: String, required: true },
    name: { type: String, required: true },
    imageEmoji: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    status: { type: String, enum: ORDER_STATUSES, default: 'PENDING' },
    fulfillment: { type: String, enum: ['delivery', 'pickup'], required: true },
    deliveryAddress: { type: String, required: true },
    contactPhone: { type: String, required: true },
    notes: { type: String, default: '' },
    totalAmount: { type: Number, required: true, min: 0 },
    statusHistory: [statusEntrySchema],
    payment: {
      status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
      razorpayOrderId: { type: String, default: '' },
      razorpayPaymentId: { type: String, default: '' },
      paidAt: { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
