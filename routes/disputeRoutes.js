const express = require('express');
const router = express.Router();
const Dispute = require('../models/Dispute');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. เปิดข้อพิพาทใหม่ (Buyer เท่านั้น)
router.post('/', protect, async (req, res) => {
    try {
        const { orderId, reason, initialMessage } = req.body;
        const order = await Order.findById(orderId);
        
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized: You don't own this order" });
        }

        // ค้นหาเจ้าของร้าน (จากสินค้าชิ้นแรกในออร์เดอร์ - ระบบเราคุม vendor 1:1)
        const Product = require('../models/Product');
        const firstItem = await Product.findById(order.orderItems[0].product);
        
        const dispute = new Dispute({
            order: orderId,
            buyer: req.user.id,
            vendor: firstItem.vendor,
            reason,
            messages: [{
                sender: req.user.id,
                senderName: req.user.username,
                role: 'buyer',
                text: initialMessage || `Dispute opened: ${reason}`
            }]
        });

        const createdDispute = await dispute.save();

        // แจ้งเตือนแอดมินและร้านค้าผ่าน Pusher
        if (req.triggerEvent) {
            req.triggerEvent('disputes', 'dispute_update', { type: 'new_dispute', id: createdDispute._id });
        }

        res.status(201).json(createdDispute);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. ดึงรายการข้อพิพาท (ตามบทบาท)
router.get('/', protect, async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === 'customer') filter.buyer = req.user.id;
        if (req.user.role === 'vendor') filter.vendor = req.user.id;
        // admin เห็นหมด

        const disputes = await Dispute.find(filter)
            .populate('order', 'totalPrice currency createdAt')
            .populate('buyer', 'username email')
            .populate('vendor', 'username')
            .sort({ updatedAt: -1 });
        
        res.json(disputes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. ดึงรายละเอียดแชทข้อพิพาท
router.get('/:id', protect, async (req, res) => {
    try {
        const dispute = await Dispute.findById(req.params.id)
            .populate('order')
            .populate('buyer', 'username email')
            .populate('vendor', 'username')
            .populate('resolution.decidedBy', 'username');
            
        if (!dispute) return res.status(404).json({ message: "Not found" });
        
        res.json(dispute);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. ส่งข้อความแชท/ตอบโต้
router.post('/:id/messages', protect, async (req, res) => {
    try {
        const { text } = req.body;
        const dispute = await Dispute.findById(req.params.id);
        if (!dispute) return res.status(404).json({ message: "Not found" });

        const newMessage = {
            sender: req.user.id,
            senderName: req.user.username,
            role: req.user.role,
            text
        };

        dispute.messages.push(newMessage);
        await dispute.save();

        if (req.triggerEvent) {
            req.triggerEvent(`dispute-${dispute._id}`, 'new_dispute_message', { disputeId: dispute._id, message: newMessage });
        }

        res.status(201).json(newMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. เปลี่ยนสถานะ/Escalate ไปหาแอดมิน
router.patch('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const dispute = await Dispute.findById(req.params.id);
        if (!dispute) return res.status(404).json({ message: "Not found" });

        // Security check: Only participants or admins can modify status
        if (dispute.customer.toString() !== req.user.id.toString() && 
            dispute.vendor.toString() !== req.user.id.toString() && 
            req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized access to this dispute" });
        }

        // Security check: Only admins can resolve or close via this generic endpoint
        if (['resolved', 'closed'].includes(status) && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Only admins can resolve or close cases." });
        }

        dispute.status = status;
        await dispute.save();

        if (req.triggerEvent) {
            req.triggerEvent('disputes', 'dispute_update', { type: 'status_change', id: dispute._id, status });
            req.triggerEvent(`dispute-${dispute._id}`, 'status_change', { id: dispute._id, status });
        }

        res.json(dispute);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. ตัดสินผล/ปิดเคส (เฉพาะ Admin)
router.post('/:id/resolve', protect, authorize('admin'), async (req, res) => {
    try {
        const { outcome, notes } = req.body;
        const dispute = await Dispute.findById(req.params.id);
        if (!dispute) return res.status(404).json({ message: "Not found" });

        dispute.status = 'resolved';
        dispute.resolution = {
            decidedBy: req.user.id,
            decidedAt: Date.now(),
            outcome,
            notes
        };

        // ส่งข้อความระบบแจ้งการตัดสิน
        dispute.messages.push({
            sender: req.user.id,
            senderName: 'ELITE SYSTEM ARCHITECT',
            role: 'admin',
            text: `⚖️ CASE RESOLVED: ${outcome}. Note: ${notes}`
        });

        await dispute.save();

        if (req.triggerEvent) {
            req.triggerEvent('disputes', 'dispute_update', { type: 'resolved', id: dispute._id });
            req.triggerEvent(`dispute-${dispute._id}`, 'status_change', { id: dispute._id, status: 'resolved' });
        }

        res.json(dispute);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
