const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');

/** Builds the Express app. Used by local dev (src/index.js) and the Vercel serverless entry (api/index.js). */
function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // ── CORS ────────────────────────────────────────────────────────────────────
  const allowedOrigins = (process.env.CORS_ORIGIN ?? '*').split(',').map((s) => s.trim());
  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
      credentials: true, // needed for cookies
    })
  );

  // ── Body / cookies ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());

  // ── Routes ──────────────────────────────────────────────────────────────────
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/admin', adminRoutes);

  // ── Health check ────────────────────────────────────────────────────────────
  app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));

  // ── 404 ─────────────────────────────────────────────────────────────────────
  app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));

  // ── Errors (bad JSON bodies, oversized payloads, anything unexpected) ───────
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed')
      return res.status(400).json({ success: false, message: 'The request body is not valid JSON.' });
    if (err.type === 'entity.too.large')
      return res.status(413).json({ success: false, message: 'The request is too large.' });
    console.error('unhandled error:', err);
    res.status(500).json({ success: false, message: 'The server had a problem. Please try again in a moment.' });
  });

  return app;
}

module.exports = { createApp };
