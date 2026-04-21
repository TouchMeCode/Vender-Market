const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

/* =====================================================================
  ⚙️ TODO (พลช - Backend): ภาพรวมและสิ่งที่ควรเพิ่มเพื่อให้ระบบแน่นหนา ไม่เละเทะ

  สิ่งที่ทำไปแล้ว: โครงสร้าง Router, Schema พื้นฐาน, REST API สำหรับจัดการข้อมูล

  สิ่งที่พลช "ต้องทำ" เพื่อให้ API ทำงานจริงได้อย่างปลอดภัย:
  1. สร้าง Middleware พิเศษ (authMiddleware.js): 
     - ตรวจสอบ JWT Token จาก req.headers.authorization
     - เช็คว่า Token ถูกต้องไหม หมดอายุหรือยัง
     - แยกสิทธิ์ (Role-based): requireAdmin, requireVendor
  2. การตรวจสอบข้อมูลฝั่งเซิร์ฟเวอร์ (Validation):
     - อย่าเชื่อข้อมูลจากฟลุ๊ค (Frontend) 100% ต้องใช้ไลบรารีอย่าง 'joi' หรือ 'express-validator' 
       ดักจับค่าไว้ก่อน ก่อนเอาไปยัดลง DB (ลบช่องโหว่ที่คนอาจพิมพ์ราคาติดลบเข้ามา)
  3. Image Handlers (ไฟล์รูป):
     - การทำอัปโหลดรูป (uploadRouter) ให้เช็คชนิดไฟล์รับแค่ jpg, png รองรับขนาดไม่เกิน 2-5MB
     - เก็บเป็น URL รูปจาก Cloudinary ลงใน DB 
  4. Database Transaction:
     - ตอนผู้ใช้กด "สั่งซื้อ" ควรศึกษาการทำ Transaction (Session) ของ MongoDB เผื่อในกรณีที่สร้าง Order สำเร็จ แต่ตัดของในคลัง (Stock) ไม่สำเร็จ ระบบจะต้อง Rollback เงินลูกค้ากลับ (สำคัญมาก)
===================================================================== */

const path = require('path');
const connectDB = require('./config/db');

// สร้างแอป Express
const app = express();

// เชื่อมต่อ MongoDB
connectDB();

// ให้ Express เข้าใจ JSON และยอมรับการเรียกจาก React หน้าบ้าน
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cors());

// [Elite Logger] Simple incoming request logger for debugging production 404s
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// [Security] NoSQL Injection Shield
// Recursive function to strip any keys starting with $
const sanitizeData = (data) => {
  if (data instanceof Object) {
    for (const key in data) {
      if (key.startsWith('$')) {
        delete data[key];
      } else if (data[key] instanceof Object) {
        sanitizeData(data[key]);
      }
    }
  }
};

app.use((req, res, next) => {
  sanitizeData(req.body);
  sanitizeData(req.query);
  sanitizeData(req.params);
  next();
});

// Serve Static Files for Uploads
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Import Routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const authRouter = require('./routes/authRouter');
const shopsRouter = require('./routes/shopsRouter');
const ordersRouter = require('./routes/ordersRouter');
const disputeRoutes = require('./routes/disputeRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const uploadRouter = require('./routes/uploadRouter');
const withdrawalRoutes = require('./routes/withdrawalRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const pusher = require('./utils/pusher');

// ส่งต่อ pusher object ไปยัง routes ต่างๆ ผ่าน req แทน io (Vercel Compatibility)
app.use((req, res, next) => {
  req.pusher = pusher;
  // เพื่อความเป๊ะ: สร้าง function trigger ที่ใช้งานง่าย
  req.triggerEvent = (channel, event, data) => {
    pusher.trigger(channel, event, data).catch(err => console.error("Pusher Trigger Error:", err));
  };
  next();
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/shops', shopsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/disputes', disputeRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/upload', uploadRouter);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api/notifications', notificationRoutes);

// สร้าง Route เริ่มต้นสำหรับทดสอบ API
app.get('/', (req, res) => {
    res.json({ message: "ยินดีต้อนรับสู่ VendorHub API ครับ!" });
});

// [Elite Handler] Catch-all 404 for API routes to prevent SPA fallback (Unexpected token <)
app.use('/api/*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        message: `Elite Endpoint [${req.method}] ${req.originalUrl} not found in this node.` 
    });
});

// เริ่มต้นเปิดเซิร์ฟเวอร์
const http = require('http');
const server = http.createServer(app);

// Export app for Vercel serverless environment
module.exports = app;

// เริ่ม HTTP server เฉพาะตอนรัน Local (Vercel จะใช้ module.exports แทน)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
        console.log(`🚀 Real-Time Server เปิดทำงานแล้วที่พอร์ต ${PORT}`);
    });
}
