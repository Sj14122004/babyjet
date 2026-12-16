/**
 * Adds the pictures in seed-photos/ to the sample products and articles that have none yet:
 *   node src/seed-photos.js
 * Safe to run again. It never replaces a picture someone has chosen.
 * The pictures are generated illustrations without any brand. Replace them with photos of the real packs.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { readFile } = require('./cms/files');
const { Item, Media } = require('./models/Content');
const Product = require('./models/Product');

const PRODUCTS = [
  [/^NAN PRO 1/, 'formula-blue'],
  [/^Aptamil/, 'formula-green'],
  [/^Pampers/, 'diapers-stack'],
  [/^Huggies/, 'diapers-pack'],
  [/^WaterWipes/, 'wipes-white'],
  [/^Himalaya.*Wipes/i, 'wipes-green'],
  [/^Philips Avent/, 'bottle'],
  [/Gripe Water/i, 'gripe-water'],
  [/Spoon/i, 'spoons'],
  [/Sippy/i, 'sippy-cup'],
];
const POSTS = { 'how-a-babyjet-request-works': 'post-packing', 'a-simple-checklist-for-your-baby-supplies-shelf': 'post-drawer' };

async function upload(name) {
  const existing = await Media.findOne({ name: `${name}.webp`, uploadedBy: 'BabyJet' }).select('_id');
  if (existing) return `/media/${existing._id}`;
  const { file, error } = readFile({ name: `${name}.webp`, base64: fs.readFileSync(path.join(__dirname, '..', 'seed-photos', `${name}.webp`)).toString('base64') }, 'image');
  if (error) throw new Error(`${name}: ${error}`);
  return `/media/${(await Media.create({ ...file, uploadedBy: 'BabyJet' }))._id}`;
}

async function seedPhotos() {
  for (const product of await Product.find({ image: { $in: ['', null] } })) {
    const match = PRODUCTS.find(([pattern]) => pattern.test(product.name));
    if (!match) {
      console.log(`${product.name}: no picture, its category photo is shown`);
      continue;
    }
    await Product.updateOne({ _id: product._id }, { $set: { image: await upload(match[1]) } });
    console.log(`${product.name}: ${match[1]}`);
  }
  for (const [slug, name] of Object.entries(POSTS)) {
    const post = await Item.findOne({ kind: 'post', slug });
    if (!post || post.data.image) continue;
    await Item.updateOne({ _id: post._id }, { $set: { 'data.image': await upload(name) } });
    console.log(`${post.data.title}: ${name}`);
  }
}

mongoose
  .connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME ?? 'nightpod' })
  .then(seedPhotos)
  .then(() => mongoose.disconnect())
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
