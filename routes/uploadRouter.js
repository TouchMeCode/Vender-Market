const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการอัปโหลดไฟล์ (/upload)
// (เดิมเป็นชื่อชิษณุพงศ์ แต่ตามตกลงใหม่ พลช ทำหลังบ้านทั้งหมด)
// ==========================================

// 1. POST /api/upload/product
// ใช้สำหรับ Vendor อัปโหลดรูปสินค้าขึ้น Cloudinary
// Req. body: formData: { image: File }
// Res. body: { url }
router.post('/product', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 2. POST /api/upload/shop
// ใช้สำหรับ Vendor อัปโหลดโลโก้ร้านค้าขึ้น Cloudinary
// Req. body: formData: { image: File }
// Res. body: { url }
router.post('/shop', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

module.exports = router;
