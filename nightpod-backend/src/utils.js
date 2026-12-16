const mongoose = require('mongoose');

const SERVER_ERROR = 'The server had a problem. Please try again in a moment.';

/** Mirrors the app's order rules (nightpod-frontend/src/lib/orderRules.ts). */
const TRANSITIONS = {
  PENDING: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['DISPATCHED'],
  DISPATCHED: ['DELIVERED'],
  DELIVERED: [],
  REJECTED: [],
  CANCELLED: [],
};

/** Same limit as the app's cart (MAX_PER_ITEM). */
const MAX_PER_ITEM = 10;

const isValidId = (id) => typeof id === 'string' && mongoose.isValidObjectId(id) && /^[a-f0-9]{24}$/i.test(id);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** router.param handler: unknown-format ids are simply "not found", not a server error. */
const validateIdParam = (what) => (req, res, next, id) => {
  if (!isValidId(id)) return res.status(404).json({ success: false, message: `${what} not found.` });
  next();
};

/** Maps Mongoose validation/cast errors to 400 and hides everything else behind a 500. */
function sendError(res, err, label) {
  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors ?? {})[0];
    return res.status(400).json({ success: false, message: first?.message ?? 'Invalid input.' });
  }
  if (err?.name === 'CastError') return res.status(400).json({ success: false, message: `Invalid ${err.path}.` });
  console.error(`${label}:`, err);
  return res.status(500).json({ success: false, message: SERVER_ERROR });
}

module.exports = { SERVER_ERROR, TRANSITIONS, MAX_PER_ITEM, isValidId, escapeRegex, validateIdParam, sendError };
