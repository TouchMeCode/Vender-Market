const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

// สร้างแอป Express
const app = express();

// เชื่อมต่อ MongoDB
connectDB();

// ให้ Express เข้าใจ JSON และยอมรับการเรียกจาก React หน้าบ้าน
app.use(express.json());
app.use(cors());

// Import Routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');

// Mount Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

// สร้าง Route เริ่มต้นสำหรับทดสอบ API (เช่นเดียวกับการยิงทดสอบบน Postman)
app.get('/', (req, res) => {
    res.json({ message: "ยินดีต้อนรับสู่ VendorHub API ครับ!" });
});

// เริ่มต้นเปิดเซิร์ฟเวอร์
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server เปิดทำงานแล้วที่พอร์ต ${PORT}`);
});
