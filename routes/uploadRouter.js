const express = require('express');
const router = express.Router();
const upload = require('../middleware/multerConfig');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. POST /api/upload/product
// ใช้สำหรับ Vendor อัปโหลดรูปสินค้า
router.post('/product', protect, authorize('vendor'), upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "กรุณาเลือกไฟล์รูปภาพ" });
        }
        // ในเครื่อง Local เราเก็บที่ /public/uploads
        // เวลาเรียกใช้หน้าบ้านจะเรียกผ่าน /uploads/ชื่อไฟล์
        const url = `/uploads/${req.file.filename}`;
        res.json({ url });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. POST /api/upload/shop
// ใช้สำหรับ Vendor อัปโหลดโลโก้ร้านค้า
router.post('/shop', protect, authorize('vendor'), upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "กรุณาเลือกไฟล์รูปภาพ" });
        }
        const url = `/uploads/${req.file.filename}`;
        res.json({ url });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
