const mongoose = require('mongoose');

/**
 * A website video. A database entry can hold 16 MB and one answer on Vercel 4.5 MB, so the file is
 * kept in parts. `version` comes from the content, which lets browsers keep the parts for good.
 */
const videoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    version: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    parts: { type: Number, required: true },
  },
  { timestamps: true }
);
const partSchema = new mongoose.Schema({
  name: { type: String, required: true },
  version: { type: String, required: true },
  n: { type: Number, required: true },
  bytes: { type: Buffer, required: true },
});
partSchema.index({ name: 1, version: 1, n: 1 }, { unique: true });

module.exports = { Video: mongoose.model('Video', videoSchema), VideoPart: mongoose.model('VideoPart', partSchema) };
