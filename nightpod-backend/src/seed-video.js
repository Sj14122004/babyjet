/**
 * Stores the website's videos in the database:
 *   node src/seed-video.js
 * Run it again after changing a file in nightpod-frontend/public/video.
 */
require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { Video, VideoPart } = require('./models/Video');

const FOLDER = path.join(__dirname, '..', '..', 'nightpod-frontend', 'public', 'video');
const PART_SIZE = 2 * 1024 * 1024;

async function storeVideo(name, file) {
  const version = crypto.createHash('sha256').update(file).digest('hex').slice(0, 16);
  const parts = Math.ceil(file.length / PART_SIZE);
  for (let n = 0; n < parts; n++) {
    await VideoPart.updateOne({ name, version, n }, { $set: { bytes: file.subarray(n * PART_SIZE, (n + 1) * PART_SIZE) } }, { upsert: true });
  }
  // Visitors are sent to the new version only once all of it is stored.
  await Video.updateOne({ name }, { $set: { version, parts, mime: 'video/mp4', size: file.length } }, { upsert: true });
  await VideoPart.deleteMany({ name, version: { $ne: version } });
  return { version, parts };
}

module.exports = { PART_SIZE, storeVideo };

if (require.main === module) {
  mongoose
    .connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME ?? 'nightpod' })
    .then(async () => {
      for (const name of ['babyjet-preview', 'babyjet']) {
        const { parts } = await storeVideo(name, fs.readFileSync(path.join(FOLDER, `${name}.mp4`)));
        console.log(`${name}: stored in ${parts} part(s)`);
      }
    })
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
