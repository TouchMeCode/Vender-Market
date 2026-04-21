const express = require('express');
const router = express.Router();
const { Withdrawal, AuditLog } = require('../models/EliteOperations');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. POST /api/withdrawals - (Vendor) หมดยอดเงินและขอถอนเงิน
router.post('/', protect, authorize('vendor'), async (req, res) => {
    try {
        const { amount, bankDetails } = req.body;
        const vendor = await User.findById(req.user.id);

        if (vendor.walletBalance < amount) {
            return res.status(400).json({ message: "ยอดเงินคงเหลือไม่เพียงพอสำหรับการถอน" });
        }

        // หักเงินเตรียมไว้ (Hold funds)
        vendor.walletBalance -= amount;
        await vendor.save();

        const withdrawal = new Withdrawal({
            vendor: req.user.id,
            amount,
            bankDetails: bankDetails || vendor.bankDetails,
            status: 'pending'
        });

        await withdrawal.save();

        // บันทึก Audit Log
        const audit = new AuditLog({
            actor: req.user.id,
            action: 'WITHDRAWAL_REQUESTED',
            targetType: 'Withdrawal',
            targetId: withdrawal._id,
            details: `Vendor requested payout of ${amount}`
        });
        await audit.save();

        res.status(201).json({ success: true, data: withdrawal });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. GET /api/withdrawals/my - (Vendor) ดูประวัติการถอนเงินของตัวเอง
router.get('/my', protect, authorize('vendor'), async (req, res) => {
    try {
        const history = await Withdrawal.find({ vendor: req.user.id }).sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. GET /api/withdrawals - (Admin) ดูคำขอถอนเงินทั้งหมด
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find().populate('vendor', 'username shopName email').sort({ createdAt: -1 });
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. PATCH /api/withdrawals/:id/status - (Admin) อนุมัติหรือปฏิเสธการถอนเงิน
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { status, adminNote, referenceNumber } = req.body;
        const withdrawal = await Withdrawal.findById(req.params.id);

        if (!withdrawal) return res.status(404).json({ message: "Withdrawal not found" });

        if (status === 'rejected' && withdrawal.status !== 'rejected') {
            // คืนเงินให้ Vendor ถ้าถูกปฏิเสธ
            const vendor = await User.findById(withdrawal.vendor);
            vendor.walletBalance += withdrawal.amount;
            await vendor.save();
        }

        withdrawal.status = status;
        if (adminNote) withdrawal.adminNote = adminNote;
        if (referenceNumber) withdrawal.referenceNumber = referenceNumber;

        await withdrawal.save();

        // บันทึก Audit Log
        const audit = new AuditLog({
            actor: req.user.id,
            action: `WITHDRAWAL_${status.toUpperCase()}`,
            targetType: 'Withdrawal',
            targetId: withdrawal._id,
            details: `Admin ${status} the payout request.`
        });
        await audit.save();

        res.json({ success: true, data: withdrawal });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
