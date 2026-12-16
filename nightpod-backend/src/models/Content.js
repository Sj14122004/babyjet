const mongoose = require('mongoose');

/** One fixed page of the website. `data` is checked against cms/schema.js before it is saved. */
const pageSchema = new mongoose.Schema(
  { key: { type: String, required: true, unique: true }, data: { type: Object, required: true }, updatedBy: { type: String, default: '' } },
  { timestamps: true, minimize: false }
);

/** Anything the admin can add many of: articles, jobs, reviews, questions… */
const itemSchema = new mongoose.Schema(
  {
    kind: { type: String, required: true },
    slug: { type: String },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    data: { type: Object, required: true },
    updatedBy: { type: String, default: '' },
  },
  { timestamps: true, minimize: false }
);
itemSchema.index({ kind: 1, order: 1 });
itemSchema.index({ kind: 1, slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } });

/** Uploaded pictures (public) and CVs (private). */
const mediaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    isPrivate: { type: Boolean, default: false },
    bytes: { type: Buffer, required: true },
    uploadedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

const INBOX_STATUSES = ['new', 'in progress', 'done'];
const inboxFields = {
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  message: { type: String, default: '' },
  status: { type: String, enum: INBOX_STATUSES, default: 'new' },
  // A keyed hash, kept only to slow down spam. The address itself is not stored.
  from: { type: String, default: '', select: false },
};
const enquirySchema = new mongoose.Schema({ ...inboxFields, topic: { type: String, required: true } }, { timestamps: true });
const applicationSchema = new mongoose.Schema(
  { ...inboxFields, jobId: { type: String, default: '' }, jobTitle: { type: String, required: true }, link: { type: String, default: '' }, resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Media' }, resumeName: { type: String, default: '' } },
  { timestamps: true }
);

module.exports = {
  INBOX_STATUSES,
  Page: mongoose.model('Page', pageSchema),
  Item: mongoose.model('ContentItem', itemSchema),
  Media: mongoose.model('Media', mediaSchema),
  Enquiry: mongoose.model('Enquiry', enquirySchema),
  Application: mongoose.model('Application', applicationSchema),
};
