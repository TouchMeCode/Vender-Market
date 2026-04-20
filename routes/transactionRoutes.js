const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. ดึงประวัติธุรกรรมของตัวเอง
router.get('/my', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. จำลองการเติมเงิน (Simulated Top-up)
router.post('/topup', protect, async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid amount" });

        const user = await User.findById(req.user.id);
        user.walletBalance += amount;
        await user.save();

        const transaction = new Transaction({
            user: req.user.id,
            amount,
            type: 'credit',
            description: 'Elite Wallet Top-up (Simulated)',
            source: 'PromptPay Simulation'
        });
        await transaction.save();

        res.json({ balance: user.walletBalance, transaction });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. ดึงยอดคงเหลือปัจจุบัน
router.get('/balance', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('walletBalance elitePoints');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
