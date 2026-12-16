/**
 * Run once to seed the database:
 *   node src/seed.js
 *
 * Creates:
 *   - admin@nightpod.com  (role: admin)
 *   - parent@nightpod.com (role: parent)
 *   - 10 sample products
 *
 * Passwords come from SEED_ADMIN_PASSWORD and SEED_PARENT_PASSWORD in .env.
 * If one is missing, a random password is made and printed once.
 */
require('dotenv').config();
const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

const PRODUCTS = [
  { name: 'NAN PRO 1 Infant Formula', description: 'Starter formula for newborns 0–6 months. Fortified with DHA and probiotics.', category: 'formula', price: 749, stockQuantity: 50, imageEmoji: '🍼', ageSuitability: '0–6 months', warnings: 'Not a substitute for breast milk.', isActive: true },
  { name: 'Aptamil Stage 2 Follow-On', description: 'Follow-on formula for babies 6–12 months with iron and vitamins.', category: 'formula', price: 849, stockQuantity: 40, imageEmoji: '🍼', ageSuitability: '6–12 months', warnings: 'Consult a doctor before changing formula.', isActive: true },
  { name: 'Pampers Active Baby Diapers S', description: 'Super-absorbent diapers for small babies 4–8 kg. Pack of 42.', category: 'diapers', price: 549, stockQuantity: 100, imageEmoji: '🩲', ageSuitability: '4–8 kg', warnings: 'Check for allergies. Change every 3–4 hours.', isActive: true },
  { name: 'Huggies Ultra Dry Diapers M', description: 'Medium diapers 7–12 kg. 12-hour dryness protection. Pack of 36.', category: 'diapers', price: 629, stockQuantity: 80, imageEmoji: '🩲', ageSuitability: '7–12 kg', warnings: 'Dispose of used diapers hygienically.', isActive: true },
  { name: 'WaterWipes Baby Wipes', description: '99.9% water wipes — gentle on newborn skin. Pack of 60.', category: 'wipes', price: 299, stockQuantity: 150, imageEmoji: '🧻', ageSuitability: 'All ages', warnings: 'External use only.', isActive: true },
  { name: 'Himalaya Baby Gentle Wipes', description: 'Aloe vera enriched wipes with no alcohol or parabens. Pack of 72.', category: 'wipes', price: 199, stockQuantity: 120, imageEmoji: '🌿', ageSuitability: 'All ages', warnings: 'Avoid contact with eyes.', isActive: true },
  { name: 'Philips Avent Anti-Colic Bottle', description: 'AirFree vent reduces colic, gas and reflux. 260 ml.', category: 'colic', price: 999, stockQuantity: 30, imageEmoji: '🍶', ageSuitability: '0+ months', warnings: 'Sterilise before first use.', isActive: true },
  { name: 'Woodward\'s Gripe Water', description: 'Trusted relief for infant colic and stomach discomfort. 150 ml.', category: 'colic', price: 129, stockQuantity: 60, imageEmoji: '💧', ageSuitability: '1 month+', warnings: 'Do not exceed recommended dose. Consult a doctor.', isActive: true },
  { name: 'Mee Mee Soft Silicone Spoon Set', description: 'BPA-free silicone weaning spoons. Set of 4 — suitable for first foods.', category: 'feeding', price: 349, stockQuantity: 45, imageEmoji: '🥄', ageSuitability: '4 months+', warnings: 'Inspect before each use. Replace if damaged.', isActive: true },
  { name: 'Nuby No-Spill Sippy Cup', description: 'Easy-grip training cup with no-spill valve. 240 ml.', category: 'feeding', price: 449, stockQuantity: 35, imageEmoji: '🥤', ageSuitability: '6 months+', warnings: 'Clean thoroughly after each use.', isActive: true },
];

const adminPassword = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
const parentPassword = process.env.SEED_PARENT_PASSWORD || crypto.randomBytes(9).toString('base64url');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({ email: { $in: ['admin@nightpod.com', 'parent@nightpod.com'] } });
  await User.create([
    { name: 'NightPod Admin', email: 'admin@nightpod.com', password: adminPassword, role: 'admin' },
    { name: 'Test Parent', email: 'parent@nightpod.com', password: parentPassword, role: 'parent' },
  ]);
  console.log(`Seeded users: admin@nightpod.com / ${adminPassword}, parent@nightpod.com / ${parentPassword}`);

  await Product.deleteMany({});
  await Product.insertMany(PRODUCTS);
  console.log(`Seeded ${PRODUCTS.length} products`);

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch((err) => { console.error(err); process.exit(1); });
