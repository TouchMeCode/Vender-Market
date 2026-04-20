const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการคำสั่งซื้อ (/orders)
// ==========================================

const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// 1. POST /api/orders/
// ใช้สำหรับสร้างคำสั่งซื้อใหม่ (แบบ Global Logistics)
router.post('/', protect, async (req, res) => {
    try {
        const { orderItems, shippingAddress, itemsPrice, taxPrice, shippingPrice, totalPrice, paymentMethod } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: "No order items" });
        }

        // สร้าง Order ใหม่
        const order = new Order({
            user: req.user.id,
            orderItems,
            shippingAddress,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            paymentMethod,
            currency: req.body.currency || 'THB',
            exchangeRate: req.body.exchangeRate || 1.0,
            taxInvoice: req.body.taxInvoice || { requested: false }
        });

        // [Elite Economy] Handle Wallet Payment
        if (paymentMethod === 'EliteWallet') {
            const User = require('../models/User');
            const userProfile = await User.findById(req.user.id);
            if (userProfile.walletBalance < totalPrice) {
                return res.status(400).json({ message: "พลช (System): ยอดเงินใน Elite Wallet ไม่เพียงพอ กรุณาเติมเงินก่อนครับ" });
            }
            
            // Deduct funds
            userProfile.walletBalance -= totalPrice;
            await userProfile.save();

            // Record transaction
            const Transaction = require('../models/Transaction');
            const transaction = new Transaction({
                user: req.user.id,
                amount: totalPrice,
                type: 'debit',
                description: `Payment for Order #${orderId_temp || 'MarketItem'}`,
                source: 'Elite Wallet',
                order: null // Will link after save
            });
            await transaction.save();
        }

        const createdOrder = await order.save();

        // [Elite Phase F] Broadcast order to Admin & Vendor via Pusher
        if (req.triggerEvent) {
            req.triggerEvent('orders', 'new_order', {
                orderId: createdOrder._id,
                totalPrice: createdOrder.totalPrice,
                currency: createdOrder.currency
            });
        }

        // [Elite Phase G] อัปเดตสต็อกสินค้า (รองรับ Variants)
        for (const item of orderItems) {
            const productToUpdate = await Product.findById(item.product);
            if (!productToUpdate) continue;

            if (item.selectedVariant) {
                // ค้นหา Variant ที่ตรงกับที่ลูกค้าเลือก
                const variantIndex = productToUpdate.variants.findIndex(v => {
                    // เปรียบเทียบ values (เช่น { Color: 'Red' })
                    return JSON.stringify(v.values) === JSON.stringify(item.selectedVariant);
                });

                if (variantIndex !== -1) {
                    productToUpdate.variants[variantIndex].stock -= item.quantity;
                }
            }
            
            // ลดสต็อกรวมของสินค้า (Global Stock)
            productToUpdate.stock -= item.quantity;
            await productToUpdate.save();
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("Order Creation Error:", error);
        res.status(500).json({ message: error.message });
    }
});

// 2. GET /api/orders/my
router.get('/my', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. GET /api/orders (Admin only)
const { authorize } = require('../middleware/authMiddleware');
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'username email')
            .populate('orderItems.product', 'name price images')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. PATCH /api/orders/:id/status (Admin only)
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { isPaid, isDelivered } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) return res.status(404).json({ message: "Order not found" });

        if (isPaid !== undefined) {
            order.isPaid = isPaid;
            if (isPaid) order.paidAt = Date.now();
        }
        if (isDelivered !== undefined) {
            order.isDelivered = isDelivered;
            if (isDelivered) order.deliveredAt = Date.now();
        }

        const updatedOrder = await order.save();

        if (req.triggerEvent) {
            req.triggerEvent('orders', 'order_update', {
                orderId: req.params.id,
                isPaid: updatedOrder.isPaid,
                isDelivered: updatedOrder.isDelivered
            });
        }
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. PATCH /api/orders/:id/vendor-status (Vendor only)
router.patch('/:id/vendor-status', protect, authorize('vendor'), async (req, res) => {
    try {
        const { isDelivered, trackingNumber, carrier } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        const vendorProducts = await Product.find({ vendor: req.user.id }).distinct('_id');
        const hasVendorProduct = order.orderItems.some(item => 
            vendorProducts.some(vp => vp.toString() === item.product.toString())
        );

        if (!hasVendorProduct) {
            return res.status(403).json({ message: "Forbidden: Product mismatch" });
        }

        if (isDelivered !== undefined) {
            order.isDelivered = isDelivered;
            if (isDelivered) {
                order.deliveredAt = Date.now();
                // Add to timeline
                order.tracking.statusTimeline.push({
                    status: 'Shipped',
                    message: `Package handed over to ${carrier || 'Courier'}`
                });
            }
        }

        if (trackingNumber) order.tracking.number = trackingNumber;
        if (carrier) order.tracking.carrier = carrier;

        const updatedOrder = await order.save();
        
        if (req.triggerEvent) {
            req.triggerEvent('orders', 'order_update', {
                orderId: req.params.id,
                isDelivered: updatedOrder.isDelivered,
                tracking: updatedOrder.tracking
            });
        }
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. GET /api/orders/shop
router.get('/shop', protect, authorize('vendor'), async (req, res) => {
    try {
        // ค้นหา Order ที่มีสินค้าที่ vendor นี้เป็นเจ้าของ
        const vendorProducts = await Product.find({ vendor: req.user.id }).distinct('_id');
        const orders = await Order.find({
            'orderItems.product': { $in: vendorProducts }
        }).populate('user', 'username email').sort({ createdAt: -1 });
        
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
