const express = require('express');
const crypto = require('crypto');
const { PAGES, KINDS } = require('../cms/schema');
const defaults = require('../cms/defaults');
const { readFile } = require('../cms/files');
const { Page, Item, Media, Enquiry, Application } = require('../models/Content');
const Product = require('../models/Product');
const { Video, VideoPart } = require('../models/Video');
const { isValidId, sendError } = require('../utils');

const router = express.Router();

const TOPICS = ['General question', 'Help with a request', 'Product suggestion', 'Partnership', 'Feedback or review', 'Privacy'];
/** Visitors get a copy up to 20 seconds old, so a published change is live within a minute. */
const PUBLIC_CACHE = 'public, max-age=0, s-maxage=20, stale-while-revalidate=40';

const todayInIndia = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const isOpen = (job) => !job.data.closes || job.data.closes >= todayInIndia();
const toItem = (x) => ({ id: x._id.toString(), slug: x.slug, ...x.data });

async function loadPages() {
  const saved = Object.fromEntries((await Page.find().lean()).map((x) => [x.key, x.data]));
  return Object.fromEntries(Object.keys(PAGES).map((key) => [key, { ...defaults.PAGES[key], ...saved[key] }]));
}

// GET /api/site  — everything the public website shows, in one call
router.get('/', async (_req, res) => {
  try {
    const [pages, items, products] = await Promise.all([
      loadPages(),
      Item.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Product.find({ isActive: true }).sort({ name: 1 }).lean(),
    ]);
    const lists = Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, items.filter((x) => x.kind === kind)]));
    lists.job = lists.job.filter(isOpen);
    const shaped = Object.fromEntries(Object.entries(lists).map(([kind, list]) => [kind, list.map(toItem)]));
    // The full article is loaded when someone opens it.
    shaped.post = shaped.post.map(({ body: _body, ...rest }) => rest).sort((a, b) => b.date.localeCompare(a.date));
    res.set('Cache-Control', PUBLIC_CACHE).json({
      success: true,
      data: {
        pages,
        items: shaped,
        products: products.map((x) => ({
          id: x._id.toString(),
          name: x.name,
          description: x.description,
          category: x.category,
          price: x.price,
          image: x.image ?? '',
          ageSuitability: x.ageSuitability,
          inStock: x.stockQuantity > 0,
        })),
        topics: TOPICS,
      },
    });
  } catch (err) {
    sendError(res, err, 'site error');
  }
});

// GET /api/site/posts/:slug
router.get('/posts/:slug', async (req, res) => {
  try {
    const post = await Item.findOne({ kind: 'post', published: true, slug: req.params.slug }).lean();
    if (!post) return res.status(404).json({ success: false, message: 'Article not found.' });
    res.set('Cache-Control', PUBLIC_CACHE).json({ success: true, data: toItem(post) });
  } catch (err) {
    sendError(res, err, 'post error');
  }
});

const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** Checks the fields both public forms share. */
function readPerson(body) {
  const person = { name: text(body.name), email: text(body.email).toLowerCase(), phone: text(body.phone), message: text(body.message) };
  if (person.name.length < 2 || person.name.length > 80) return { error: 'Enter your name.' };
  if (person.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email)) return { error: 'Enter a valid email address.' };
  if (person.phone && !/^\+?[\d\s()-]{7,20}$/.test(person.phone)) return { error: 'Enter a valid phone number, or leave it empty.' };
  if (person.message.length > 3000) return { error: 'Your message can have at most 3000 characters.' };
  return { person };
}

const senderOf = (req) => {
  const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '').split(',')[0].trim();
  return crypto.createHmac('sha256', process.env.JWT_SECRET).update(ip).digest('hex').slice(0, 24);
};

/** The database keeps the count because each serverless instance has its own memory. */
async function tooMany(Model, from, email) {
  const since = { $gte: new Date(Date.now() - 3600 * 1000) };
  const [byEmail, bySender, total] = await Promise.all([
    Model.countDocuments({ email, createdAt: since }),
    Model.countDocuments({ from, createdAt: since }),
    Model.countDocuments({ createdAt: since }),
  ]);
  return byEmail >= 5 || bySender >= 20 || total >= 200;
}
const TOO_MANY = 'You have sent several messages already. Please try again in an hour.';

// POST /api/site/enquiries  — contact form
router.post('/enquiries', async (req, res) => {
  try {
    const body = req.body ?? {};
    // People never see this field. Only form-filling robots complete it.
    if (text(body.website)) return res.status(201).json({ success: true, data: null });
    const { person, error } = readPerson(body);
    if (error) return res.status(400).json({ success: false, message: error });
    if (person.message.length < 10) return res.status(400).json({ success: false, message: 'Write a message of at least 10 characters.' });
    if (!TOPICS.includes(body.topic)) return res.status(400).json({ success: false, message: 'Choose what your message is about.' });
    const from = senderOf(req);
    if (await tooMany(Enquiry, from, person.email)) return res.status(429).json({ success: false, message: TOO_MANY });
    await Enquiry.create({ ...person, topic: body.topic, from });
    res.status(201).json({ success: true, data: null });
  } catch (err) {
    sendError(res, err, 'enquiry error');
  }
});

// POST /api/site/applications  — job application with a PDF CV
router.post('/applications', async (req, res) => {
  try {
    const body = req.body ?? {};
    if (text(body.website)) return res.status(201).json({ success: true, data: null });
    const { person, error } = readPerson(body);
    if (error) return res.status(400).json({ success: false, message: error });
    const link = text(body.link);
    if (link && (link.length > 300 || !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(link)))
      return res.status(400).json({ success: false, message: 'Your profile link must start with https://' });

    let jobTitle = 'Open application';
    const jobId = text(body.jobId);
    if (jobId) {
      const job = isValidId(jobId) && (await Item.findOne({ _id: jobId, kind: 'job', published: true }).lean());
      if (!job || !isOpen(job)) return res.status(400).json({ success: false, message: 'This opening is closed.' });
      jobTitle = job.data.title;
    } else if (!(await loadPages()).careers.openApplications) {
      return res.status(400).json({ success: false, message: 'Choose one of the openings.' });
    }

    const cv = readFile(body.resume, 'pdf');
    if (cv.error) return res.status(400).json({ success: false, message: cv.error });
    const from = senderOf(req);
    if (await tooMany(Application, from, person.email)) return res.status(429).json({ success: false, message: TOO_MANY });

    const resume = await Media.create({ ...cv.file, isPrivate: true });
    try {
      await Application.create({ ...person, jobId, jobTitle, link, resume: resume._id, resumeName: cv.file.name, from });
    } catch (err) {
      await Media.deleteOne({ _id: resume._id });
      throw err;
    }
    res.status(201).json({ success: true, data: null });
  } catch (err) {
    sendError(res, err, 'application error');
  }
});

// GET /api/site/video/:name  — which version of the video is current, and in how many parts it comes
router.get('/video/:name', async (req, res) => {
  try {
    const video = await Video.findOne({ name: req.params.name }).lean();
    if (!video) return res.status(404).json({ success: false, message: 'Video not found.' });
    const { version, parts, mime, size } = video;
    res.set('Cache-Control', PUBLIC_CACHE).json({ success: true, data: { version, parts, mime, size } });
  } catch (err) {
    sendError(res, err, 'video error');
  }
});

// GET /api/site/video/:name/:version/:n  — one part. It never changes, so browsers and Vercel keep it for a year.
router.get('/video/:name/:version/:n', async (req, res) => {
  try {
    const { name, version, n } = req.params;
    const part = /^\d{1,3}$/.test(n) && (await VideoPart.findOne({ name, version, n: Number(n) }));
    if (!part) return res.status(404).json({ success: false, message: 'Video not found.' });
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(part.bytes.length),
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(part.bytes);
  } catch (err) {
    sendError(res, err, 'video error');
  }
});

module.exports = router;
