const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    // ผู้ซื้อ (เชื่อมโยงกับโมเดล User)
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // รายการสินค้าที่สั่งซื้อ
    orderItems: [
        {
            // เชื่อมโยงกับสินค้า
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            // ชื่อสินค้า (เก็บไว้ในออร์เดอร์ป้องกันการเปลี่ยนชื่อทีหลังแล้วกระทบประวัติ)
            name: { type: String, required: true },
            // จำนวนที่ซื้อ
            quantity: { type: Number, required: true },
            // ราคา ณ ตอนที่ซื้อ
            price: { type: Number, required: true },
            // [Elite Phase G] ข้อมูล Variant ที่เลือก
            selectedVariant: {
                type: Object, // { "Color": "Red", "Size": "XL" }
                default: null
            }
        }
    ],
    // ข้อมูลจัดส่ง
    shippingAddress: {
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        country: { type: String, required: true }
    },
    // สรุปยอดเงินแยกส่วน (Senior Level Logistics)
    itemsPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    taxPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    // วิธีการชำระเงิน
    paymentMethod: {
        type: String,
        required: true,
        enum: ['PromptPay', 'CreditCard', 'CashOnDelivery'],
        default: 'PromptPay'
    },
    // ราคารวมทั้งหมด (จะถูกบันทึกในสกุลเงินหลักคือ THB)
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    // สรุปการเงินสำหรับ Marketplace (Elite Economics)
    orderNumber: {
        type: String,
        unique: true
    },
    commissionAmount: { 
        type: Number,
        default: 0.0
    },
    vendorNetEarnings: {
        type: Number,
        default: 0.0
    },
    // สกุลเงินที่ใช้ตอนสั่งซื้อ (Global Trade Support)
    currency: {
        type: String,
        required: true,
        default: 'THB'
    },
    // อัตราแลกเปลี่ยน ณ วันที่สั่งซื้อ (Auditing & Accounting)
    exchangeRate: {
        type: Number,
        required: true,
        default: 1.0
    },
    // ข้อมูลพัสดุ (Enterprise Logistics)
    tracking: {
        carrier: { type: String, default: "" },
        number: { type: String, default: "" },
        statusTimeline: [
            {
                status: { type: String },
                timestamp: { type: Date, default: Date.now },
                message: { type: String }
            }
        ]
    },
    // ข้อมูลใบกำกับภาษี (Tax Compliance)
    taxInvoice: {
        requested: { type: Boolean, default: false },
        details: {
            name: { type: String },
            taxId: { type: String },
            address: { type: String }
        },
        invoiceUrl: { type: String }
    },
    // สถานะการจ่ายเงิน
    isPaid: {
        type: Boolean,
        required: true,
        default: false
    },
    // วันที่จ่ายเงิน
    paidAt: {
        type: Date
    },
    // สถานะการจัดส่ง
    isDelivered: {
        type: Boolean,
        required: true,
        default: false
    },
    // วันที่จัดส่งสำเร็จ
    deliveredAt: {
        type: Date
    },
    // สถานะการได้รับสินค้า (ยืนยันโดยคนซื้อ)
    isReceived: {
        type: Boolean,
        required: true,
        default: false
    },
    // วันที่ลูกค้ายืนยันว่าได้รับสินค้า
    receivedAt: {
        type: Date
    }
}, { 
    timestamps: true 
});

// [Elite Optimization] Speed up order indexing and user history
orderSchema.index({ user: 1 });
orderSchema.index({ isPaid: 1 });
orderSchema.index({ orderNumber: 1 });

module.exports = mongoose.model('Order', orderSchema);
