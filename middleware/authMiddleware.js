const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware เพื่อเช็คว่า User ล็อกอินมาหรือยัง
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // ดึง token ออกมาจาก header
            token = req.headers.authorization.split(' ')[1];

            // ถอดรหัส token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');

            // หา User จาก DB แล้วแนบไปกับ req (ห้ามเอา password ไปด้วย)
            req.user = await User.findById(decoded.id).select('-password');

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'ไม่มีสิทธิ์เข้าถึง, Token ไม่ถูกต้อง' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
    }
};

// Middleware เพื่อเช็คสิทธิ์ (Role)
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `คุณไม่มีสิทธิ์ทำงานนี้ (ต้องการ role: ${roles.join(', ')})` 
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
