const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการ Authentication (/auth)
// ดูแลทั้งกลุ่มนี้คนเดียว
// ==========================================

// 1. POST /api/auth/register
// ใช้สำหรับลงทะเบียน Customer หรือ Vendor ใหม่
// Req. body: { name, email, password, role }
// Res. body: { message }
router.post('/register', async (req, res) => {
    // TODO (พลช): เขียนโค้ดเช็ค email ซ้ำ, เข้ารหัสรหัสผ่าน (bcrypt), บันทึก User
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 2. POST /api/auth/login
// ใช้สำหรับเข้าสู่ระบบทุก role คืนค่าเป็น JWT Token
// Req. body: { email, password }
// Res. body: { message, token, role }
router.post('/login', async (req, res) => {
    // TODO (พลช): เขียนโค้ดเช็ค email, ตรวจรหัสผ่าน, สร้าง JWT Token
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 3. GET /api/auth/me
// ใช้สำหรับดึงข้อมูล user ปัจจุบันจาก token
// Req. header: { authorization: "Bearer token" }
// Res. body: { user }
router.get('/me', async (req, res) => {
    // TODO (พลช): เขียนโค้ดถอดรหัส JWT Token แล้วคืนค่าข้อมูล User
    res.status(501).json({ message: "Not Implemented Yet" });
});

module.exports = router;
