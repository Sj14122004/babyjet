require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and set a long random JWT_SECRET.');
  process.exit(1);
}

const PORT = process.env.PORT ?? 5000;
const app = createApp();

mongoose
  .connect(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/nightpod', { dbName: process.env.MONGODB_DB_NAME ?? 'nightpod' })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`NightPod backend running on http://0.0.0.0:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
