const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // ชื่อผู้ใช้
    username: {
        type: String,
        required: [true, 'กรุณาระบุชื่อผู้ใช้งาน'],
        trim: true
    },
    // อีเมล
    email: {
        type: String,
        required: [true, 'กรุณาระบุอีเมล'],
        unique: true, // ห้ามซ้ำ
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'กรุณาระบุรูปแบบอีเมลให้ถูกต้อง'
        ]
    },
    // รหัสผ่าน
    password: {
        type: String,
        required: [true, 'กรุณาระบุรหัสผ่าน'],
        minlength: 6 // อย่างน้อย 6 ตัวอักษร
    },
    // บทบาท (เพื่อให้รู้ว่าเป็นลูกค้าซื้อของ หรือคนขายของ หรือแอดมิน)
    role: {
        type: String,
        enum: ['customer', 'vendor', 'admin'],
        default: 'customer'
    },
    // ที่อยู่จัดส่ง
    address: {
        type: String,
        default: ""
    },
    // เบอร์โทรศัพท์
    phoneNumber: {
        type: String,
        default: ""
    },
    // การยืนยันตัวตน (Elite Trust KYC)
    isVerified: {
        type: Boolean,
        default: false
    },
    // ความปลอดภัย (Security Settings)
    twoFactorEnabled: {
        type: Boolean,
        default: false
    },
    // ค่ากำหนดส่วนตัว (Global Preferences)
    preferredLanguage: {
        type: String,
        default: "th"
    },
    preferredCurrency: {
        type: String,
        default: "THB"
    },
    // ระบบเศรษฐกิจภายใน (Elite Economy)
    walletBalance: {
        type: Number,
        default: 0
    },
    elitePoints: {
        type: Number,
        default: 0
    }
}, { 
    timestamps: true // สร้าง createdAt และ updatedAt ให้อัตโนมัติ
});

// ก่อนบันทึกข้อมูล (Save) ให้เช็คว่ารหัสผ่านถูกแก้ไหม ถ้าใช่ให้ Hash ก่อนลง DB
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

module.exports = mongoose.model('User', userSchema);
