const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// สร้าง JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

// 1. POST /api/auth/register
// ลงชื่อเข้าใช้งาน
router.post('/register', async (req, res) => {
    const { username, email, password, role } = req.body;

    try {
        // เช็คว่า User มีอยู่แล้วไหม
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'อีเมลนี้ถูกใช้งานไปแล้ว' });
        }

        // สร้าง User ใหม่ (ให้ Model จัดการ Hash เอง)
        // [Elite Security Fix]: Whitelist allowed roles to prevent privilege escalation
        const assignedRole = ['customer', 'vendor'].includes(role) ? role : 'customer';
        const user = await User.create({
            username,
            email,
            password,
            role: assignedRole,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' });
    }
});

// 2. POST /api/auth/login
// เข้าสู่ระบบ
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        // ตรวจสอบรหัสผ่าน
        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' });
    }
});

// 3. GET /api/auth/me
// ดึงข้อมูลตัวเอง
router.get('/me', protect, async (req, res) => {
    res.json(req.user);
});

module.exports = router;
