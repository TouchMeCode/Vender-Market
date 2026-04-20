const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการร้านค้า (/shops)
// ==========================================

const User = require('../models/User');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. POST /api/shops/
// ใช้สำหรับ Vendor ขอเปิดร้านใหม่ (รอ Admin อนุมัติ)
// Req. header: { authorization: 'Bearer token (vendor)' }
// Req. body: { shopName, description, logoUrl }
// Res. body: { shop }
router.post('/', protect, authorize('vendor'), async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 2. GET /api/shops/
// ใช้สำหรับดึงรายการร้านที่ได้รับการอนุมัติแล้วทั้งหมด
// Res. body: { shops[] }
router.get('/', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 3. GET /api/shops/:id
// ใช้สำหรับดูข้อมูลร้านและรายการสินค้าในร้าน
router.get('/:id', async (req, res) => {
    try {
        const vendorId = req.params.id;
        const shop = await User.findById(vendorId).select('username email role');
        if (!shop || shop.role !== 'vendor') {
            return res.status(404).json({ message: "Shop not found" });
        }
        const products = await Product.find({ vendor: vendorId }).populate('category', 'name').sort({ createdAt: -1 });
        res.json({ shop, products });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. PUT /api/shops/:id/approve
// ใช้สำหรับ Admin อนุมัติติร้านค้า
// Req. header: { authorization: 'Bearer token (admin)' }
// Res. body: { message }
router.put('/:id/approve', protect, authorize('admin'), async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 5. PUT /api/shops/:id
// ใช้สำหรับ Vendor แก้ไขข้อมูลร้านของตัวเอง
// Req. header: { authorization: 'Bearer token (vendor)' }
// Req. body: { shopData }
// Res. body: { shop }
router.put('/:id', protect, authorize('vendor'), async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

module.exports = router;
