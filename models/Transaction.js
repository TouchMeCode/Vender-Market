const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    // เจ้าของกระเป๋าเงิน
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // จำนวนเงิน (หรือแต้ม)
    amount: {
        type: Number,
        required: true
    },
    // สกุลเงิน (THB, points)
    unit: {
        type: String,
        enum: ['THB', 'points'],
        default: 'THB'
    },
    // ประเภทธุรกรรม
    type: {
        type: String,
        enum: ['credit', 'debit'], // credit = เพิ่มเงิน, debit = หักเงิน
        required: true
    },
    // เหตุผล/คำอธิบาย
    description: {
        type: String,
        required: true
    },
    // แหล่งที่มา (เช่น 'Order Purchase', 'Refund', 'Top-up')
    source: {
        type: String,
        required: true
    },
    // อ้างอิง Order (ถ้ามี)
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Transaction', transactionSchema);
