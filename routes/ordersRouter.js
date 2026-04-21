const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการคำสั่งซื้อ (/orders)
// ==========================================

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

// Utility: Generate Professional Order Number (e.g., VH-20240421-XXXX)
const generateOrderNumber = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `VH-${date}-${random}`;
};

// 1. POST /api/orders/
// ใช้สำหรับสร้างคำสั่งซื้อใหม่ (แบบ Global Logistics)
router.post('/', protect, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { orderItems, shippingAddress, itemsPrice, taxPrice, shippingPrice, totalPrice, paymentMethod } = req.body;

        if (!orderItems || orderItems.length === 0) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "No order items" });
        }

        // สร้าง Order ใหม่ (เตรียมไว้ก่อน)
        const order = new Order({
            user: req.user.id,
            orderNumber: generateOrderNumber(),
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
            const userProfile = await User.findById(req.user.id).session(session);
            if (!userProfile || userProfile.walletBalance < totalPrice) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: "พลช (System): ยอดเงินใน Elite Wallet ไม่เพียงพอ กรุณาเติมเงินก่อนครับ" });
            }
            
            // Deduct funds
            userProfile.walletBalance -= totalPrice;
            await userProfile.save({ session });

            // Record transaction
            const transactionRecord = new Transaction({
                user: req.user.id,
                amount: totalPrice,
                type: 'debit',
                description: `Payment for Order #${order.orderNumber}`,
                source: 'Elite Wallet',
                order: order._id
            });
            await transactionRecord.save({ session });

            // Set as paid immediately
            order.isPaid = true;
            order.paidAt = Date.now();
        }

        // เซฟ Order (ใช้ session)
        const createdOrder = await order.save({ session });

        // [Elite Phase G] อัปเดตสต็อกสินค้า (รองรับ Variants)
        for (const item of orderItems) {
            const productToUpdate = await Product.findById(item.product).session(session);
            if (!productToUpdate) {
                throw new Error(`Product not found: ${item.product}`);
            }

            // ตรวจสอบสต็อกก่อน
            let currentStock = productToUpdate.stock;
            if (item.selectedVariant) {
                const variant = productToUpdate.variants.find(v => 
                    JSON.stringify(v.values) === JSON.stringify(item.selectedVariant)
                );
                if (variant) {
                    if (variant.stock < item.quantity) {
                        throw new Error(`Insufficient stock for variant of product: ${productToUpdate.name}`);
                    }
                    variant.stock -= item.quantity;
                }
            }

            if (currentStock < item.quantity) {
                throw new Error(`Insufficient stock for product: ${productToUpdate.name}`);
            }

            productToUpdate.stock -= item.quantity;
            await productToUpdate.save({ session });
        }

        // Commit ทั้งหมดถ้ามาถึงตรงนี้
        await session.commitTransaction();
        session.endSession();

        // ---------------------------------------------------
        // Tasks after transaction (Email, Pusher, Payouts)
        // ---------------------------------------------------

        // [Marketplace Logic] If paid, process vendor payouts
        if (createdOrder.isPaid) {
            await processVendorPayouts(createdOrder);
        }

        // [Elite Phase F] Broadcast via Pusher
        if (req.triggerEvent) {
            req.triggerEvent('orders', 'new_order', {
                orderId: createdOrder._id,
                totalPrice: createdOrder.totalPrice,
                currency: createdOrder.currency
            });
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        // Rollback ทุกอย่างถ้าเกิด error ในพาร์ท transaction
        if (session.inAtomicityMode()) {
            await session.abortTransaction();
        }
        session.endSession();
        console.error("Order Creation Error:", error);
        res.status(500).json({ message: error.message });
    }
});

// 2. GET /api/orders/my
router.get('/my', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const count = await Order.countDocuments({ user: req.user.id });
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            count,
            pagination: {
                page,
                pages: Math.ceil(count / limit),
                limit
            },
            data: orders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. GET /api/orders (Admin only)
const { authorize } = require('../middleware/authMiddleware');
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await Order.countDocuments();
        const orders = await Order.find()
            .populate('user', 'username email')
            .populate('orderItems.product', 'name price images')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            count,
            pagination: {
                page,
                pages: Math.ceil(count / limit),
                limit
            },
            data: orders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3.1 GET /api/orders/analytics/admin (Admin only)
router.get('/analytics/admin', protect, authorize('admin'), async (req, res) => {
    try {
        const now = new Date();
        const startOfDay = new Date(now.setHours(0,0,0,0));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const stats = await Order.aggregate([
            {
                $facet: {
                    daily: [
                        { $match: { createdAt: { $gte: startOfDay } } },
                        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
                    ],
                    monthly: [
                        { $match: { createdAt: { $gte: startOfMonth } } },
                        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
                    ],
                    yearly: [
                        { $match: { createdAt: { $gte: startOfYear } } },
                        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
                    ],
                    allTime: [
                        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
                    ],
                    tax: [
                        { $group: { _id: null, total: { $sum: "$taxPrice" } } }
                    ]
                }
            }
        ]);

        const result = {
            daily: stats[0].daily[0]?.total || 0,
            monthly: stats[0].monthly[0]?.total || 0,
            yearly: stats[0].yearly[0]?.total || 0,
            totalGTV: stats[0].allTime[0]?.total || 0,
            totalTax: stats[0].tax[0]?.total || 0
        };

        res.json(result);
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
            const wasPaid = order.isPaid;
            order.isPaid = isPaid;
            if (isPaid && !wasPaid) {
                 order.paidAt = Date.now();
                 // [Elite Economics] Trigger Vendor Payouts
                 await processVendorPayouts(order);
            }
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
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // ค้นหา Order ที่มีสินค้าที่ vendor นี้เป็นเจ้าของ
        const vendorProducts = await Product.find({ vendor: req.user.id }).distinct('_id');
        
        const count = await Order.countDocuments({
            'orderItems.product': { $in: vendorProducts }
        });

        const orders = await Order.find({
            'orderItems.product': { $in: vendorProducts }
        })
        .populate('user', 'username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
        
        // [Elite Vendor Economy Fix]
        // Filter out items belonging to other shops and recalculate the exact vendor-specific subtotal
        const processedOrders = orders.map(order => {
            const doc = order.toObject();
            doc.orderItems = doc.orderItems.filter(item => 
                vendorProducts.some(vp => vp.toString() === item.product.toString())
            );
            doc.totalPrice = doc.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            return doc;
        });

        res.json({
            success: true,
            count,
            pagination: {
                page,
                pages: Math.ceil(count / limit),
                limit
            },
            data: processedOrders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6.1 GET /api/orders/analytics/shop (Vendor only)
router.get('/analytics/shop', protect, authorize('vendor'), async (req, res) => {
    try {
        const vendorProducts = await Product.find({ vendor: req.user.id }).distinct('_id');
        
        const now = new Date();
        const startOfDay = new Date(now.setHours(0,0,0,0));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        // For vendor, we only count items belonging to them
        // This is tricky with aggregate because totalPrice is on the order level.
        // We need to unwind and calculate vendor-specific totals.
        const stats = await Order.aggregate([
            { $unwind: "$orderItems" },
            { $match: { "orderItems.product": { $in: vendorProducts } } },
            {
                $facet: {
                    daily: [
                        { $match: { createdAt: { $gte: startOfDay } } },
                        { $group: { _id: null, total: { $sum: { $multiply: ["$orderItems.price", "$orderItems.quantity"] } } } }
                    ],
                    monthly: [
                        { $match: { createdAt: { $gte: startOfMonth } } },
                        { $group: { _id: null, total: { $sum: { $multiply: ["$orderItems.price", "$orderItems.quantity"] } } } }
                    ],
                    yearly: [
                        { $match: { createdAt: { $gte: startOfYear } } },
                        { $group: { _id: null, total: { $sum: { $multiply: ["$orderItems.price", "$orderItems.quantity"] } } } }
                    ]
                }
            }
        ]);

        const result = {
            daily: stats[0].daily[0]?.total || 0,
            monthly: stats[0].monthly[0]?.total || 0,
            yearly: stats[0].yearly[0]?.total || 0
        };

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 7. [Marketplace Economics Engine]
// Logic to split funds between platform and vendors
async function processVendorPayouts(order) {
    try {
        let totalCommission = 0;
        let totalNet = 0;

        // Group items by vendor to handle multi-vendor payments
        const vendorEarnings = {}; // { vendorId: amount }

        for (const item of order.orderItems) {
            const product = await Product.findById(item.product).populate('vendor');
            if (!product || !product.vendor) continue;

            const vendor = product.vendor;
            const itemTotal = item.price * item.quantity;
            
            // Use vendor specific commission or default
            const rate = vendor.commissionRate || 5.0;
            const commission = (itemTotal * rate) / 100;
            const net = itemTotal - commission;

            totalCommission += commission;
            totalNet += net;

            const vId = vendor._id.toString();
            vendorEarnings[vId] = (vendorEarnings[vId] || 0) + net;
        }

        // Update Order Financials
        order.commissionAmount = totalCommission;
        order.vendorNetEarnings = totalNet;
        await order.save();

        // Credit Vendor Wallets & Create History
        for (const [vId, amount] of Object.entries(vendorEarnings)) {
            const vendor = await User.findById(vId);
            if (!vendor) continue;

            vendor.walletBalance += amount;
            await vendor.save();

            // Record income transaction
            const incomeTx = new Transaction({
                user: vId,
                amount: amount,
                type: 'credit',
                description: `Sales revenue from Order #${order.orderNumber}`,
                source: 'Marketplace Sale',
                order: order._id
            });
            await incomeTx.save();

            // Create Notification
            const notice = new Notification({
                user: vId,
                title: 'New Sales Revenue!',
                message: `You earned ${amount.toLocaleString()} ${order.currency} from order ${order.orderNumber}. Funds have been added to your wallet.`,
                link: `/orders/${order._id}`,
                type: 'Payment'
            });
            await notice.save();
        }
    } catch (err) {
        console.error("Marketplace Payout Engine Error:", err);
    }
}

// 7. PATCH /api/orders/:id/receive (Confirm receipt - Buyer only)
router.patch('/:id/receive', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        // ป้องกันคนอื่นมาแอบกดแทน
        if (order.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "คุณไม่มีสิทธิ์จัดการออร์เดอร์นี้" });
        }

        if (!order.isDelivered) {
            return res.status(400).json({ message: "ผู้ขายยังไม่ได้จัดส่งสินค้า ไม่สามารถยืนยันการรับได้" });
        }

        order.isReceived = true;
        order.receivedAt = Date.now();
        const updatedOrder = await order.save();

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
