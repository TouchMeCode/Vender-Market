const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการคำสั่งซื้อ (/orders)
// ==========================================

// 1. POST /api/orders/
// ใช้สำหรับสร้างคำสั่งซื้อใหม่ แยก sub-order ตามร้านค้า
// Req. body: { items[], shipping, total }
// Res. body: { orderId, orderNumber }
router.post('/', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 2. GET /api/orders/my
// ใช้สำหรับ Customer ดูประวัติคำสั่งซื้อของตัวเอง
// Req. header: { authorization: "Bearer token" }
// Res. body: { orders[] }
router.get('/my', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 3. GET /api/orders/shop
// ใช้สำหรับ Vendor ดูคำสั่งซื้อของร้านตัวเอง
// Req. header: { authorization: "Bearer token (vendor)" }
// Res. body: { orders[] }
router.get('/shop', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 4. GET /api/orders/
// ใช้สำหรับ Admin ดูคำสั่งซื้อทั้งหมดในระบบ
// Req. header: { authorization: "Bearer token (admin)" }
// Res. body: { orders[] }
router.get('/', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 5. POST /api/orders/:id/promptpay
// ใช้สำหรับสร้าง QR Code PromptPay ตามยอดที่ต้องชำระ
// Req. body: { amount }
// Res. body: { qr, amount }
router.post('/:id/promptpay', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 6. POST /api/orders/:id/slip
// ใช้สำหรับ Customer อัปโหลดสลิปยืนยันการชำระเงิน
// Req. body: formData: { slip: File }
// Res. body: { slipUrl }
router.post('/:id/slip', async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

module.exports = router;
