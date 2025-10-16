const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Signup (parent or child)
router.post('/signup', async (req, res) => {
  const { name, email, password, role, linkCode } = req.body;

  try {
    if (!['parent', 'child'].includes(role)) return res.status(400).json({ msg: 'Invalid role' });

    let existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'Email already exists' });

    let parentId = null;

    if (role === 'child') {
      if (!linkCode) return res.status(400).json({ msg: 'linkCode required for child signup' });

      const parent = await User.findOne({ linkCode, role: 'parent' });
      if (!parent) return res.status(400).json({ msg: 'Invalid link code' });

      parentId = parent._id;
    }

    // Create user — password will be hashed automatically by pre-save hook
    const user = await User.create({
      name,
      email,
      password,
      role,
      parent: parentId
    });

    const payload = {
      id: user._id,
      name: user.name,
      role: user.role
    };
    if (user.role === 'parent') payload.linkCode = user.linkCode;
    if (user.role === 'child') payload.parentId = user.parent;

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: payload });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    // Compare plain password with hashed password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = {
      id: user._id,
      name: user.name,
      role: user.role
    };
    if (user.role === 'parent') payload.linkCode = user.linkCode;
    if (user.role === 'child') payload.parentId = user.parent;

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: payload });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;