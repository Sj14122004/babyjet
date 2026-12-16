const jwt = require('jsonwebtoken');
const User = require('../models/User');

function extractToken(req) {
  // Standard bearer header, for clients that cannot rely on cookies
  const auth = req.headers.authorization ?? '';
  const bearer = /^Bearer\s+([A-Za-z0-9._-]+)$/i.exec(auth);
  if (bearer) return bearer[1];
  // App sends the JWT in the Cookie header as "token=<jwt>"
  const cookieHeader = req.headers.cookie ?? '';
  const match = /(?:^|;\s*)token=([A-Za-z0-9._-]+)/.exec(cookieHeader);
  if (match) return match[1];
  // Fallback: standard cookie-parser populates req.cookies
  if (req.cookies?.token) return req.cookies.token;
  return null;
}

async function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (!roles.includes(req.user.role))
      return res.status(403).json({ success: false, message: 'You do not have permission for this action.' });
    next();
  };
}

module.exports = { requireAuth, requireRole };
