const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    // ชื่อหมวดหมู่ (เช่น เสื้อผ้า, เครื่องใช้ไฟฟ้า)
    name: {
        type: String,
        required: [true, 'กรุณาระบุชื่อหมวดหมู่'],
        unique: true, // ห้ามชื่อหมวดหมู่ซ้ำ
        trim: true
    },
    // คำอธิบายหมวดหมู่
    description: {
        type: String,
        default: ""
    },
    // รูปภาพหมวดหมู่
    image: {
        type: String,
        default: ""
    }
}, { 
    timestamps: true // สร้าง createdAt และ updatedAt ให้อัตโนมัติ
});

module.exports = mongoose.model('Category', categorySchema);
