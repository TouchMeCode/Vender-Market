const express = require('express'); // ดึง Express Framework มาใช้งาน
const router = express.Router(); // สร้างตัวจัดการเส้นทาง (Router)
const User = require('../models/User'); // ดึง Model ของ User มาเพื่อติดต่อกับ Database
const { protect, authorize } = require('../middleware/authMiddleware');

// GET all users: ดึงข้อมูลผู้ใช้ทั้งหมด (Admin Only)
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /:id/role: แก้ไขบทบาทของผู้ใช้ (Admin Only)
router.patch('/:id/role', protect, authorize('admin'), async (req, res) => {
    try {
        const { role } = req.body;
        if (!['customer', 'vendor', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }
        
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /:id/verify: ยืนยันตัวตน (Elite Trust KYC) - เฉพาะแอดมิน
router.patch('/:id/verify', protect, authorize('admin'), async (req, res) => {
    try {
        const { isVerified } = req.body;
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.isVerified = isVerified;
        await user.save();

        res.json({ message: `User ${isVerified ? 'verified' : 'unverified'} successfully ✨`, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST / (Create a new user): สร้างผู้ใช้ใหม่ (สำหรับการ Register)
// TODO (พลช - Backend): 
// 1. เพิ่มการเข้ารหัสรหัสผ่าน (Password Hashing) ด้วย bcryptjs ก่อนเซฟลง Database
// 2. สร้างเส้นทาง POST /login เพิ่ม เพื่อให้ยิงเช็คอีเมลและรหัสผ่าน แล้วส่งกลับเป็น JWT Token
router.post('/', async (req, res) => {
    try {
        const { username, email, password, role } = req.body; // รับข้อมูลผู้ใช้จากหน้าบ้าน
        // เตรียมข้อมูลผู้ใช้ใหม่ตามโครงสร้างของ Model
        const newUser = new User({
            username,
            email,
            password,
            role: role || 'customer' // ถ้าไม่ได้ส่งบทบาทมา ให้ตั้งเป็น customer อัตโนมัติ
        });
        const savedUser = await newUser.save(); // สั่งบันทึกลง MongoDB
        res.status(201).json(savedUser); // ส่งข้อมูลที่บันทึกสำเร็จกลับไปพร้อมสถานะ 201 (Created)
    } catch (error) {
        res.status(400).json({ message: error.message }); // ถ้าข้อมูลไม่ครบหรือผิดพลาด ส่ง error 400
    }
});

// DELETE /:id (Delete a user): ลบผู้ใช้ (Admin Only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ message: 'User deleted successfully ✨' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; // ส่งออก Router นี้เพื่อให้ server.js เรียกใช้งานได้
