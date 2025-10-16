const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth')('parent');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const MoneyRequest = require('../models/MoneyRequest');
const mongoose = require('mongoose');

// Helper function to emit notification
function emitNotification(req, userId, notification) {
  const io = req.app.get('io');
  const userSockets = req.app.get('userSockets');
  const socketId = userSockets.get(userId.toString());
  
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  }
}

// Calculate monthly spent (type: 'out')
async function getMonthlySpent(childId) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const result = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(childId),
        type: 'out',
        date: { $gte: start, $lte: end }
      }
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  return result.length ? result[0].total : 0;
}

// Set allowance (one-time credit)
router.post('/set-allowance', auth, async (req, res) => {
  const { childId, amount } = req.body;
  try {
    const child = await User.findOne({ _id: childId, parent: req.user.id });
    if (!child) return res.status(404).json({ msg: 'Child not found' });

    child.balance += amount;
    await child.save();

    await Transaction.create({
      user: child._id,
      type: 'in',
      amount,
      description: 'Allowance'
    });

    // Send real-time notification to child
    emitNotification(req, childId, {
      type: 'allowance',
      title: 'Allowance Received!',
      message: `You received $${amount} allowance`,
      amount: amount,
      newBalance: child.balance,
      timestamp: new Date()
    });

    res.json({ msg: 'Allowance credited', balance: child.balance });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Set monthly budget
router.post('/set-budget', auth, async (req, res) => {
  const { childId, amount } = req.body;
  try {
    const child = await User.findOne({ _id: childId, parent: req.user.id });
    if (!child) return res.status(404).json({ msg: 'Child not found' });

    child.monthlyBudget = amount;
    await child.save();

    // Send real-time notification to child
    emitNotification(req, childId, {
      type: 'budget_updated',
      title: 'Budget Updated',
      message: `Your monthly budget has been set to $${amount}`,
      amount: amount,
      timestamp: new Date()
    });

    res.json({ msg: 'Monthly budget set', monthlyBudget: child.monthlyBudget });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// View pending requests
router.get('/requests', auth, async (req, res) => {
  try {
    const children = await User.find({ parent: req.user.id });
    const requests = await MoneyRequest.find({ child: { $in: children.map(c => c._id) }, status: 'pending' })
      .populate('child', 'name');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Approve request
router.post('/requests/:id/approve', auth, async (req, res) => {
  try {
    const request = await MoneyRequest.findById(req.params.id).populate('child');
    if (!request || request.child.parent.toString() !== req.user.id) return res.status(404).json({ msg: 'Request not found' });

    request.status = 'approved';
    await request.save();

    request.child.balance += request.amount;
    await request.child.save();

    await Transaction.create({
      user: request.child._id,
      type: 'in',
      amount: request.amount,
      description: 'Request approved'
    });

    // Send real-time notification to child
    emitNotification(req, request.child._id, {
      type: 'request_approved',
      title: 'Request Approved! 🎉',
      message: `Your request for $${request.amount} has been approved`,
      reason: request.reason,
      amount: request.amount,
      newBalance: request.child.balance,
      timestamp: new Date()
    });

    res.json({ msg: 'Request approved' });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Reject request
router.post('/requests/:id/reject', auth, async (req, res) => {
  try {
    const request = await MoneyRequest.findById(req.params.id).populate('child');
    if (!request || request.child.parent.toString() !== req.user.id) return res.status(404).json({ msg: 'Request not found' });

    request.status = 'rejected';
    await request.save();

    // Send real-time notification to child
    emitNotification(req, request.child._id, {
      type: 'request_rejected',
      title: 'Request Declined',
      message: `Your request for $${request.amount} was not approved`,
      reason: request.reason,
      amount: request.amount,
      timestamp: new Date()
    });

    res.json({ msg: 'Request rejected' });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// List all children
router.get('/children', auth, async (req, res) => {
  try {
    const children = await User.find({ parent: req.user.id }).select('name email balance monthlyBudget');
    res.json(children);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get specific child details including transactions
router.get('/children/:id', auth, async (req, res) => {
  try {
    const child = await User.findOne({ _id: req.params.id, parent: req.user.id }).select('name balance monthlyBudget');
    if (!child) return res.status(404).json({ msg: 'Child not found' });

    const monthlySpent = await getMonthlySpent(req.params.id);

    const transactions = await Transaction.find({ user: req.params.id }).sort({ date: -1 });

    res.json({
      ...child.toObject(),
      monthlySpent,
      transactions
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;