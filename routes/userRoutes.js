const express = require('express'); // ดึง Express Framework มาใช้งาน
const router = express.Router(); // สร้างตัวจัดการเส้นทาง (Router)
const User = require('../models/User'); // ดึง Model ของ User มาเพื่อติดต่อกับ Database

// GET all users: ดึงข้อมูลผู้ใช้ทั้งหมด
router.get('/', async (req, res) => {
    try {
        // หา User ทั้งหมด, ไม่เอา password, และเรียงลำดับตามวันที่สร้าง (ใหม่สุดขึ้นก่อน)
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users); // ส่งข้อมูลผู้ใช้กลับไปให้หน้าบ้านในรูปแบบ JSON
    } catch (error) {
        res.status(500).json({ message: error.message }); // ถ้าพัง ส่ง error 500 กลับไป
    }
});

// PATCH /:id/role: แก้ไขบทบาทของผู้ใช้ (เช่น เปลี่ยนจาก customer เป็น vendor)
// TODO (พลช - Backend): เพิ่ม Auth Middleware ตรวจสอบว่าต้องเป็น Admin เท่านั้นถึงจะแก้ไข Role คนอื่นได้
router.patch('/:id/role', async (req, res) => {
    try {
        const { role } = req.body; // รับค่าบทบาทใหม่จาก body ของ request
        // ตรวจสอบว่าบทบาทที่ส่งมาถูกต้องตามที่กำหนดไว้หรือไม่
        if (!['customer', 'vendor', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' }); // ถ้าไม่ใช่ ส่ง error 400 กลับไป
        }
        
        // ค้นหาและอัปเดตบทบาท โดยใช้ ID ที่ส่งมาทาง URL
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' }); // ถ้าไม่เจอ User ส่ง error 404
        }
        res.json(user); // ส่งข้อมูล User ที่อัปเดตแล้วกลับไป
    } catch (error) {
        res.status(500).json({ message: error.message }); // ถ้าพัง ส่ง error 500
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

// DELETE /:id (Delete a user): ลบผู้ใช้
// TODO (พลช - Backend): เพิ่ม Auth Middleware ตรวจสอบว่าต้องเป็น Admin เท่านั้นถึงจะลบผู้ใช้ได้
router.delete('/:id', async (req, res) => {
    try {
        // ค้นหาและลบผู้ใช้ตาม ID ที่ระบุ
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' }); // ถ้าไม่เจอ User ส่ง 404
        }
        res.json({ message: 'User deleted successfully' }); // ส่งข้อความยืนยันการลบสำเร็จ
    } catch (error) {
        res.status(500).json({ message: error.message }); // ถ้าพัง ส่ง error 500
    }
});

module.exports = router; // ส่งออก Router นี้เพื่อให้ server.js เรียกใช้งานได้
