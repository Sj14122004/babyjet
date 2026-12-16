// Vercel serverless entry point. Every request is rewritten here (see ../vercel.json),
// and the Express app inside still sees the original "/api/..." path.
require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('../src/app');

const app = createApp();

// Reuse the connection across invocations on the same warm instance instead of
// reconnecting (and piling up connections) on every request.
let connectPromise = null;
function ensureDb() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME ?? 'nightpod' })
      .catch((err) => {
        connectPromise = null; // allow retry on the next request
        throw err;
      });
  }
  return connectPromise;
}

module.exports = async (req, res) => {
  if (!process.env.JWT_SECRET) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, message: 'Server misconfigured: JWT_SECRET is not set.' }));
  }
  try {
    await ensureDb();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, message: 'The server had a problem. Please try again in a moment.' }));
  }
  return app(req, res);
};
