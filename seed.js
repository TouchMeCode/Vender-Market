const mongoose = require('mongoose');
require('dotenv').config();

// นำเข้าโมเดล User ที่เราสร้างไว้
const User = require('./models/User');

const seedDB = async () => {
    try {
        // 1. เชื่อมต่อ MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ เชื่อมต่อ MongoDB สำเร็จ');

        // 2. ลองสร้าง User สมมติ 1 คน
        const testUser = new User({
            username: 'TestVendor',
            email: 'testvendor@test.com',
            password: 'password123', // ตอนนี้ยังไม่ได้เข้ารหัส
            role: 'vendor'
        });

        // 3. บันทึกลงฐานข้อมูล
        await testUser.save();
        console.log('✅ บันทึกข้อมูลทดสอบลงใน Database สำเร็จแล้ว!');
        
        // จบการทำงาน
        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        process.exit(1);
    }
};

seedDB();
