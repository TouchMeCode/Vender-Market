const mongoose = require('mongoose');

// --- Coupon Schema ---
// สำหรับจัดการโค้ดส่วนลด (Marketing)
const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    description: { type: String },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true
    },
    discountValue: { type: Number, required: true },
    minPurchase: { type: Number, default: 0 },
    maxDiscount: { type: Number }, // ใช้สำหรับกรณี percentage เพื่อกันขาดทุน
    expiryDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    usageLimit: { type: Number, default: 100 },
    usedCount: { type: Number, default: 0 },
    // เจ้าของโค้ด (ถ้าเป็นโมเดล Marketplace อาจจะระบุว่า Vendor ไหนเป็นเจ้าของ)
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // null หมายถึง Global Coupon ของแพลตฟอร์ม
    }
}, { 
    timestamps: true 
});

// --- Wishlist Schema ---
// รายการสินค้าที่ผู้ใช้อยากได้
const wishlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    }
}, { 
    timestamps: true 
});

const Coupon = mongoose.model('Coupon', couponSchema);
const Wishlist = mongoose.model('Wishlist', wishlistSchema);

module.exports = { Coupon, Wishlist };
