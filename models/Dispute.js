const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema({
    // อ้างอิงคำสั่งซื้อที่เจ้าปัญหา
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    // ใครเป็นคนเปิดเคส (ผู้ซื้อ)
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // ร้านค้าที่เป็นคู่กรณี
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // หัวข้อการร้องเรียน (เช่น สินค้าไม่ตรงปก, ไม่ได้รับของ)
    reason: {
        type: String,
        required: true
    },
    // สถานะของเคส
    status: {
        type: String,
        enum: ['open', 'negotiating', 'admin_review', 'resolved', 'closed'],
        default: 'open'
    },
    // รายละเอียดการสนทนา (Log)
    messages: [
        {
            sender: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            senderName: String,
            role: String, // buyer, vendor, admin
            text: {
                type: String,
                required: true
            },
            timestamp: {
                type: Date,
                default: Date.now
            }
        }
    ],
    // ข้อมูลการตัดสินใจของแอดมิน (ถ้ามี)
    resolution: {
        decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        decidedAt: Date,
        outcome: String, // e.g., 'Full Refund', 'Partial Refund', 'No Refund'
        notes: String
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Dispute', disputeSchema);
