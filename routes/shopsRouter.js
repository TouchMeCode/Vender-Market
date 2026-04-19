const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการร้านค้า (/shops)
// ==========================================

// 1. POST /api/shops/
// ใช้สำหรับ Vendor ขอเปิดร้านใหม่ (รอ Admin อนุมัติ)
// Req. header: { authorization: 'Bearer token (vendor)' }
// Req. body: { shopName, description, logoUrl }
// Res. body: { shop }
router.post('/', async (req, res) => {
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
// Req. params: id
// Res. body: { shop, products[] }
router.get('/:id', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 4. PUT /api/shops/:id/approve
// ใช้สำหรับ Admin อนุมัติติร้านค้า
// Req. header: { authorization: 'Bearer token (admin)' }
// Res. body: { message }
router.put('/:id/approve', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 5. PUT /api/shops/:id
// ใช้สำหรับ Vendor แก้ไขข้อมูลร้านของตัวเอง
// Req. header: { authorization: 'Bearer token (vendor)' }
// Req. body: { shopData }
// Res. body: { shop }
router.put('/:id', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

module.exports = router;
