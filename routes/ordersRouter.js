const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการคำสั่งซื้อ (/orders)
// ==========================================

const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// 1. POST /api/orders/
// ใช้สำหรับสร้างคำสั่งซื้อใหม่
// Req. body: { orderItems[], shippingAddress, totalPrice, paymentMethod }
router.post('/', protect, async (req, res) => {
    try {
        const { orderItems, shippingAddress, totalPrice, paymentMethod } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: "No order items" });
        }

        // สร้าง Order ใหม่
        const order = new Order({
            user: req.user.id, // มาจาก authMiddleware
            orderItems,
            shippingAddress,
            totalPrice,
            paymentMethod
        });

        const createdOrder = await order.save();

        // [Senior Logic] อัปเดตสต็อกสินค้าทันทีที่เซิร์ฟเวอร์
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity }
            });
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("Order Creation Error:", error);
        res.status(500).json({ message: error.message });
    }
});

// 2. GET /api/orders/my
// ดึงประวัติคำสั่งซื้อของตัวเอง
router.get('/my', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. GET /api/orders/shop
// สำหรับ Vendor ดูออเดอร์ที่มีสินค้าของร้านตัวเอง
router.get('/shop', protect, async (req, res) => {
    try {
        // ค้นหา Order ที่มีสินค้าที่ vendor นี้เป็นเจ้าของ
        // หมายเหตุ: ในระบบที่ซับซ้อนกว่านี้ เราอาจต้องทำ Sub-orders แยกตามร้านค้า
        // แต่เบื้องต้นให้ดึง Order ทั้งหมดที่เกี่ยวข้องมาโชว์ก่อน
        const orders = await Order.find({
            'orderItems.product': { $in: await Product.find({ vendor: req.user.id }).distinct('_id') }
        }).populate('user', 'username email').sort({ createdAt: -1 });
        
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

module.exports = router;
