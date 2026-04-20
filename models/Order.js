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
    // ราคารวมทั้งหมด
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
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
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Order', orderSchema);
