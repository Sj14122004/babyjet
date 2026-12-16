const mongoose = require('mongoose');
const { MEDIA_PATH } = require('../cms/validate');

const CATEGORIES = ['formula', 'diapers', 'colic', 'feeding', 'wipes'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, required: true, trim: true, minlength: 5, maxlength: 600 },
    category: { type: String, required: true, enum: CATEGORIES },
    price: { type: Number, required: true, min: 0 },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    imageEmoji: { type: String, trim: true, default: '' },
    image: { type: String, default: '', validate: { validator: (v) => v === '' || MEDIA_PATH.test(v), message: 'Choose an uploaded picture.' } },
    ageSuitability: { type: String, trim: true, default: '' },
    warnings: { type: String, trim: true, default: '' },
    expiryDate: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
