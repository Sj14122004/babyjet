/**
 * Adds the starting services, questions and articles to lists that are still empty:
 *   node src/seed-content.js
 * Safe to run again. It never changes or deletes anything.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { ITEMS } = require('./cms/defaults');
const { KINDS } = require('./cms/schema');
const { cleanContent, slugify } = require('./cms/validate');
const { Item } = require('./models/Content');

async function seedContent() {
  for (const [kind, entries] of Object.entries(ITEMS)) {
    if (await Item.exists({ kind })) {
      console.log(`${kind}: already has entries, skipped`);
      continue;
    }
    const def = KINDS[kind];
    const docs = entries.map((entry, i) => {
      const data = cleanContent(def.fields, entry);
      return { kind, data, published: true, order: i + 1, updatedBy: 'BabyJet', ...(def.slug ? { slug: slugify(data[def.title]) } : {}) };
    });
    await Item.insertMany(docs);
    console.log(`${kind}: added ${docs.length}`);
  }
}

module.exports = { seedContent };

if (require.main === module) {
  mongoose
    .connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME ?? 'nightpod' })
    .then(seedContent)
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
