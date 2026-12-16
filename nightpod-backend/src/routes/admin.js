const express = require('express');
const User = require('../models/User');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateIdParam, sendError } = require('../utils');

const router = express.Router();
router.param('id', validateIdParam('User'));

// GET /api/admin/users  — list all users
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users.map((u) => u.toPublic()) });
  } catch (err) {
    sendError(res, err, 'list users error');
  }
});

// PATCH /api/admin/users/:id/role  — change a user's role
router.patch('/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.body ?? {};
    if (!['parent', 'admin', 'editor', 'delivery'].includes(role))
      return res.status(400).json({ success: false, message: 'role must be parent, admin, editor or delivery.' });
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'You cannot change your own role.' });

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user.toPublic() });
  } catch (err) {
    sendError(res, err, 'change role error');
  }
});

// DELETE /api/admin/users/:id  — delete a user
router.delete('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: null });
  } catch (err) {
    sendError(res, err, 'delete user error');
  }
});

module.exports = router;
