const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { auth } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Update profile
router.patch('/profile', auth, async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        phone: req.body.phone,
        avatar: req.body.avatar,
        country: req.body.country,
      },
    });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user wallet details
router.get('/wallet', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        storeCredit: true,
        points: true,
        xp: true,
        level: true,
      }
    });
    res.json({ wallet: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get wallet transaction history
router.get('/wallet/transactions', auth, async (req, res) => {
  try {
    const transactions = await prisma.activityLog.findMany({
      where: {
        userId: req.user.id,
        action: {
          in: ['WALLET_DEPOSIT', 'WALLET_WITHDRAWAL', 'WALLET_REFUND', 'PURCHASE_WITH_WALLET']
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
