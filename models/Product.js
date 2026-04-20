const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    // ชื่อสินค้า
    name: {
        type: String,
        required: [true, 'กรุณาระบุชื่อสินค้า'],
        trim: true
    },
    // คำอธิบายสินค้า
    description: {
        type: String,
        required: [true, 'กรุณาระบุคำอธิบายสินค้า']
    },
    // ราคาสินค้า
    price: {
        type: Number,
        required: [true, 'กรุณาระบุราคา'],
        min: [0, 'ราคาต้องไม่ติดลบ']
    },
    // รหัสผู้ขาย (เชื่อมโยงกับโมเดล User ที่มี role เป็น vendor)
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // รหัสหมวดหมู่สินค้า (เชื่อมโยงกับโมเดล Category)
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    // รูปภาพสินค้า (มักเก็บเป็น Array ของ URL)
    images: [{
        type: String
    }],
    // จำนวนในสต็อก
    stock: {
        type: Number,
        default: 0,
        min: [0, 'สต็อกสินค้าต้องไม่ติดลบ']
    },
    // ระบบรีวิว (Reviews)
    reviews: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
            username: { type: String, required: true },
            rating: { type: Number, required: true, min: 1, max: 5 },
            comment: { type: String, required: true },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    // คะแนนเฉลี่ย (เพื่อให้ดึงมาแสดงหน้าแรกได้เร็วขึ้น)
    numReviews: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0 },

    // [Elite Phase G] Advanced Multi-Variants
    // เช่น ["Color", "Size"]
    attributes: [String],
    // รายละเอียดปลีกย่อยในแต่ละตัวเลือก
    variants: [
        {
            // จับคู่ Key-Value เช่น { "Color": "Red", "Size": "XL" }
            values: Object,
            sku: { type: String, unique: false },
            price: { type: Number, required: true },
            stock: { type: Number, default: 0 }
        }
    ]
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Product', productSchema);
