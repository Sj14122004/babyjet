const express = require('express');
const jwt = require('jsonwebtoken');
const { Media } = require('../models/Content');
const { validateIdParam, sendError } = require('../utils');

const router = express.Router();
router.param('id', validateIdParam('File'));

function send(res, file, cache) {
  res.set({
    'Content-Type': file.mime,
    'Content-Length': String(file.bytes.length),
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  });
  if (file.mime === 'application/pdf') res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`);
  res.end(file.bytes);
}
const notFound = (res) => res.status(404).json({ success: false, message: 'File not found.' });

// GET /api/media/cv/:token  — a CV, through a short-lived link made for an admin
router.get('/cv/:token', async (req, res) => {
  try {
    let id;
    try {
      id = jwt.verify(req.params.token, process.env.JWT_SECRET).cv;
    } catch {
      return res.status(403).json({ success: false, message: 'This link has expired. Open the CV again from the admin panel.' });
    }
    const file = id && (await Media.findOne({ _id: id, isPrivate: true }));
    return file ? send(res, file, 'private, no-store') : notFound(res);
  } catch (err) {
    sendError(res, err, 'cv error');
  }
});

// GET /api/media/:id  — a website picture. Its content never changes, so it may be cached for a year.
router.get('/:id', async (req, res) => {
  try {
    const file = await Media.findOne({ _id: req.params.id, isPrivate: false });
    return file ? send(res, file, 'public, max-age=31536000, immutable') : notFound(res);
  } catch (err) {
    sendError(res, err, 'picture error');
  }
});

module.exports = router;
