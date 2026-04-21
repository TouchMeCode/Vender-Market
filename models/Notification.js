const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    // ผู้รับแจ้งเตือน
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // หัวข้อการแจ้งเตือน
    title: {
        type: String,
        required: true
    },
    // รายละเอียดการแจ้งเตือน
    message: {
        type: String,
        required: true
    },
    // ลิงก์ที่เกี่ยวข้อง (ถ้ามี เช่น คลิกไปที่หน้ารายการสั่งซื้อ)
    link: {
        type: String
    },
    // สถานะการอ่าน
    isRead: {
        type: Boolean,
        default: false
    },
    // ประเภทการแจ้งเตือน (Order, Payment, System, Dispute)
    type: {
        type: String,
        enum: ['Order', 'Payment', 'System', 'Dispute'],
        default: 'System'
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Notification', notificationSchema);
