const express = require('express');
const jwt = require('jsonwebtoken');
const { PAGES, KINDS } = require('../cms/schema');
const defaults = require('../cms/defaults');
const { cleanContent, InvalidContent, slugify } = require('../cms/validate');
const { readFile } = require('../cms/files');
const { INBOX_STATUSES, Page, Item, Media, Enquiry, Application } = require('../models/Content');
const Product = require('../models/Product');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateIdParam, sendError } = require('../utils');

const router = express.Router();
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const bad = (res, message, status = 400) => res.status(status).json({ success: false, message });
const missing = (res, what = 'Entry') => bad(res, `${what} not found.`, 404);

router.param('id', validateIdParam('Entry'));
router.param('key', (_req, res, next, key) => (own(PAGES, key) ? next() : missing(res, 'Page')));
router.param('kind', (_req, res, next, kind) => (own(KINDS, kind) ? next() : missing(res, 'List')));

/** Editors manage website content. Only admins see messages and applications, because those hold personal details. */
const editor = [requireAuth, requireRole('admin', 'editor')];
const admin = [requireAuth, requireRole('admin')];

const handle = (label, fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof InvalidContent) return bad(res, err.message);
    sendError(res, err, label);
  }
};

const toEntry = (x) => ({ id: x._id.toString(), kind: x.kind, slug: x.slug, published: x.published, order: x.order, data: x.data, updatedBy: x.updatedBy, updatedAt: x.updatedAt });

// GET /api/cms  — what can be edited, with counts for the overview
router.get('/', editor, handle('cms overview error', async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const [counts, enquiries, applications] = await Promise.all([
    Item.aggregate([{ $group: { _id: '$kind', total: { $sum: 1 }, live: { $sum: { $cond: ['$published', 1, 0] } } } }]),
    isAdmin ? Enquiry.countDocuments({ status: 'new' }) : 0,
    isAdmin ? Application.countDocuments({ status: 'new' }) : 0,
  ]);
  ok(res, {
    pages: PAGES,
    kinds: KINDS,
    counts: Object.fromEntries(counts.map((c) => [c._id, { total: c.total, live: c.live }])),
    inbox: { enquiries, applications },
  });
}));

// ── Pages ────────────────────────────────────────────────────────────────────
router.get('/pages/:key', editor, handle('get page error', async (req, res) => {
  const { key } = req.params;
  const saved = await Page.findOne({ key }).lean();
  ok(res, { key, data: { ...defaults.PAGES[key], ...saved?.data }, updatedBy: saved?.updatedBy ?? '', updatedAt: saved?.updatedAt ?? null });
}));

router.put('/pages/:key', editor, handle('save page error', async (req, res) => {
  const { key } = req.params;
  const data = cleanContent(PAGES[key].fields, req.body?.data);
  const saved = await Page.findOneAndUpdate({ key }, { $set: { data, updatedBy: req.user.name } }, { new: true, upsert: true }).lean();
  ok(res, { key, data: saved.data, updatedBy: saved.updatedBy, updatedAt: saved.updatedAt });
}));

// ── Lists ────────────────────────────────────────────────────────────────────
async function freeSlug(kind, title) {
  const base = slugify(title);
  for (let n = 1; ; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await Item.exists({ kind, slug }))) return slug;
  }
}

router.get('/items/:kind', editor, handle('list entries error', async (req, res) => {
  ok(res, (await Item.find({ kind: req.params.kind }).sort({ order: 1, createdAt: 1 }).lean()).map(toEntry));
}));

router.post('/items/:kind', editor, handle('create entry error', async (req, res) => {
  const { kind } = req.params;
  const def = KINDS[kind];
  const data = cleanContent(def.fields, req.body?.data);
  const last = await Item.findOne({ kind }).sort({ order: -1 }).lean();
  const item = await Item.create({
    kind,
    data,
    published: req.body.published === true,
    order: (last?.order ?? 0) + 1,
    updatedBy: req.user.name,
    ...(def.slug ? { slug: await freeSlug(kind, data[def.title]) } : {}),
  });
  ok(res, toEntry(item), 201);
}));

router.get('/items/:kind/:id', editor, handle('get entry error', async (req, res) => {
  const item = await Item.findOne({ _id: req.params.id, kind: req.params.kind }).lean();
  return item ? ok(res, toEntry(item)) : missing(res);
}));

// Changes the text, the published state, or both. The web address stays the same so links keep working.
router.put('/items/:kind/:id', editor, handle('save entry error', async (req, res) => {
  const { kind, id } = req.params;
  const set = { updatedBy: req.user.name };
  if (req.body?.data !== undefined) set.data = cleanContent(KINDS[kind].fields, req.body.data);
  if (typeof req.body?.published === 'boolean') set.published = req.body.published;
  const item = await Item.findOneAndUpdate({ _id: id, kind }, { $set: set }, { new: true }).lean();
  return item ? ok(res, toEntry(item)) : missing(res);
}));

// POST /api/cms/items/:kind/:id/move  { by: -1 | 1 }
router.post('/items/:kind/:id/move', editor, handle('move entry error', async (req, res) => {
  const { kind, id } = req.params;
  const by = req.body?.by;
  if (by !== 1 && by !== -1) return bad(res, 'Choose up or down.');
  const all = await Item.find({ kind }).select('_id').sort({ order: 1, createdAt: 1 }).lean();
  const at = all.findIndex((x) => x._id.toString() === id);
  if (at < 0) return missing(res);
  const to = at + by;
  if (to >= 0 && to < all.length) {
    const [moved] = all.splice(at, 1);
    all.splice(to, 0, moved);
    await Item.bulkWrite(all.map((x, i) => ({ updateOne: { filter: { _id: x._id }, update: { $set: { order: i + 1 } } } })));
  }
  ok(res, null);
}));

router.delete('/items/:kind/:id', editor, handle('delete entry error', async (req, res) => {
  const item = await Item.findOneAndDelete({ _id: req.params.id, kind: req.params.kind });
  return item ? ok(res, null) : missing(res);
}));

// ── Pictures ─────────────────────────────────────────────────────────────────
const toPicture = (x) => ({ id: x._id.toString(), url: `/media/${x._id}`, name: x.name, size: x.size, createdAt: x.createdAt, uploadedBy: x.uploadedBy });

router.get('/media', editor, handle('list pictures error', async (_req, res) => {
  ok(res, (await Media.find({ isPrivate: false }).select('-bytes').sort({ createdAt: -1 }).limit(300).lean()).map(toPicture));
}));

router.post('/media', editor, handle('upload error', async (req, res) => {
  const { file, error } = readFile(req.body, 'image');
  if (error) return bad(res, error);
  ok(res, toPicture(await Media.create({ ...file, uploadedBy: req.user.name })), 201);
}));

router.delete('/media/:id', editor, handle('delete picture error', async (req, res) => {
  const { id } = req.params;
  const url = `/media/${id}`;
  const [pages, items, product] = await Promise.all([Page.find().lean(), Item.find().lean(), Product.exists({ image: url })]);
  if (product || [...pages, ...items].some((x) => JSON.stringify(x.data).includes(url)))
    return bad(res, 'This picture is used on the website. Replace it there first, then delete it.', 409);
  const { deletedCount } = await Media.deleteOne({ _id: id, isPrivate: false });
  return deletedCount ? ok(res, null) : missing(res, 'Picture');
}));

// ── Messages and job applications (admins only) ──────────────────────────────
const toMessage = (x) => ({ id: x._id.toString(), name: x.name, email: x.email, phone: x.phone, message: x.message, status: x.status, createdAt: x.createdAt });
const INBOX = {
  enquiries: { Model: Enquiry, shape: (x) => ({ ...toMessage(x), subject: x.topic }) },
  applications: { Model: Application, shape: (x) => ({ ...toMessage(x), subject: x.jobTitle, link: x.link, resumeName: x.resumeName }) },
};
for (const [name, { Model, shape }] of Object.entries(INBOX)) {
  router.get(`/${name}`, admin, handle(`list ${name} error`, async (_req, res) => {
    ok(res, (await Model.find().sort({ createdAt: -1 }).limit(500).lean()).map(shape));
  }));
  router.patch(`/${name}/:id`, admin, handle(`update ${name} error`, async (req, res) => {
    if (!INBOX_STATUSES.includes(req.body?.status)) return bad(res, `status must be one of: ${INBOX_STATUSES.join(', ')}`);
    const doc = await Model.findByIdAndUpdate(req.params.id, { $set: { status: req.body.status } }, { new: true }).lean();
    return doc ? ok(res, shape(doc)) : missing(res);
  }));
  router.delete(`/${name}/:id`, admin, handle(`delete ${name} error`, async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) return missing(res);
    if (doc.resume) await Media.deleteOne({ _id: doc.resume });
    ok(res, null);
  }));
}

// A CV opens in the browser or PDF viewer, which cannot send the app's sign-in, so it gets a link that works for five minutes.
router.post('/applications/:id/resume-link', admin, handle('cv link error', async (req, res) => {
  const doc = await Application.findById(req.params.id).lean();
  if (!doc?.resume) return missing(res, 'CV');
  ok(res, { path: `/media/cv/${jwt.sign({ cv: doc.resume.toString() }, process.env.JWT_SECRET, { expiresIn: '5m' })}` });
}));

module.exports = router;
