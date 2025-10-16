const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth')('child');
const MoneyRequest = require('../models/MoneyRequest');
const Transaction = require('../models/Transaction');
const Goal = require('../models/Goal');
const User = require('../models/User');

// Helper function to emit notification
function emitNotification(req, userId, notification) {
  const io = req.app.get('io');
  const userSockets = req.app.get('userSockets');
  const socketId = userSockets.get(userId.toString());
  
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  }
}

// Request money from parent
router.post('/request-money', auth, async (req, res) => {
  const { amount, reason } = req.body;
  try {
    const request = await MoneyRequest.create({ child: req.user.id, amount, reason });
    
    // Send notification to parent
    const child = await User.findById(req.user.id);
    emitNotification(req, child.parent, {
      type: 'money_request',
      title: 'New Money Request',
      message: `${child.name} requested $${amount}`,
      reason: reason,
      amount: amount,
      childName: child.name,
      childId: req.user.id,
      requestId: request._id,
      timestamp: new Date()
    });

    res.json({ msg: 'Request sent', request });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Spend money
router.post('/spend', auth, async (req, res) => {
  const { amount, description, category, notes } = req.body;
  try {
    if (req.user.balance < amount) return res.status(400).json({ msg: 'Insufficient balance' });

    req.user.balance -= amount;
    await req.user.save();

    await Transaction.create({ user: req.user.id, type: 'out', amount, description, category, notes });

    res.json({ msg: 'Transaction recorded', balance: req.user.balance });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Transaction history
router.get('/transactions', auth, async (req, res) => {
  try {
    const txs = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.json(txs);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get money requests
router.get('/requests', auth, async (req, res) => {
  try {
    const requests = await MoneyRequest.find({ child: req.user.id }).sort({ date: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get goals
router.get('/goals', auth, async (req, res) => {
  try {
    const goals = await Goal.find({ child: req.user.id });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Create goal
router.post('/goals', auth, async (req, res) => {
  const { title, targetAmount, deadline, description } = req.body;
  try {
    const goal = await Goal.create({
      child: req.user.id,
      title,
      targetAmount,
      deadline: new Date(deadline),
      description
    });
    res.json(goal);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Contribute to goal
router.post('/goals/:id/contribute', auth, async (req, res) => {
  const { amount } = req.body;
  try {
    const goal = await Goal.findOne({ _id: req.params.id, child: req.user.id });
    if (!goal) return res.status(404).json({ msg: 'Goal not found' });
    if (req.user.balance < amount) return res.status(400).json({ msg: 'Insufficient balance' });

    goal.currentAmount += amount;
    await goal.save();

    req.user.balance -= amount;
    await req.user.save();

    await Transaction.create({
      user: req.user.id,
      type: 'out',
      amount,
      description: `Contribution to goal: ${goal.title}`
    });

    res.json({ msg: 'Contributed to goal', currentAmount: goal.currentAmount });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Current balance
router.get('/balance', auth, async (req, res) => {
  res.json({ balance: req.user.balance });
});

module.exports = router;