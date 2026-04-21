const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

// 1. GET /api/notifications - ดึงรายการแจ้งเตือนทั้งหมดของผู้ใช้
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await Notification.countDocuments({ user: req.user.id });
        const notifications = await Notification.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            count,
            pagination: {
                page,
                pages: Math.ceil(count / limit),
                limit
            },
            data: notifications
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. PATCH /api/notifications/:id/read - ทำเครื่องหมายเป็นอ่านแล้ว (เดี่ยว)
router.patch('/:id/read', protect, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { isRead: true },
            { new: true }
        );

        if (!notification) return res.status(404).json({ message: "Notification not found" });

        res.json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. PATCH /api/notifications/read-all - ทำเครื่องหมายเป็นอ่านแล้วทั้งหมด
router.patch('/read-all', protect, async (req, res) => {
    try {
        await Notification.updateMany(
            { user: req.user.id, isRead: false },
            { isRead: true }
        );
        res.json({ success: true, message: "All notifications marked as read" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
