const mongoose = require('mongoose');

// --- Withdrawal Schema ---
// สำหรับร้านค้าที่ต้องการถอนรายได้สะสม
const withdrawalSchema = new mongoose.Schema({
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    bankDetails: {
        bankName: String,
        accountNumber: String,
        accountName: String
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'rejected'],
        default: 'pending'
    },
    adminNote: String,
    referenceNumber: String, // หลักฐานการโอนเงิน
}, { 
    timestamps: true 
});

// --- Audit Log Schema ---
// เก็บประวัติการกระทำที่สำคัญเพื่อความโปร่งใส
const auditLogSchema = new mongoose.Schema({
    actor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String, // e.g., 'PRICE_MODIFIED', 'SHOP_SUSPENDED', 'DISPUTE_RESOLVED'
        required: true
    },
    targetType: {
        type: String, // e.g., 'Product', 'User', 'Dispute'
        required: true
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    details: {
        type: String
    }
}, { 
    timestamps: true 
});

const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema);
const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = { Withdrawal, AuditLog };
