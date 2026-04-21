const express = require('express');
const router = express.Router();

// ==========================================
// TODO (พลช - Backend): กลุ่มจัดการร้านค้า (/shops)
// ==========================================

const User = require('../models/User');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/authMiddleware');

// 1. POST /api/shops/
// ใช้สำหรับ Vendor ขอเปิดร้านใหม่ (รอ Admin อนุมัติ)
// Req. header: { authorization: 'Bearer token (vendor)' }
// Req. body: { shopName, description, logoUrl }
// Res. body: { shop }
router.post('/', protect, authorize('vendor'), async (req, res) => {
    res.status(501).json({ message: "Not Implemented Yet" });
});

// 2. GET /api/shops/
// ใช้สำหรับดึงรายการร้านที่ได้รับการอนุมัติแล้วทั้งหมด
router.get('/', async (req, res) => {
    try {
        const approvedShops = await User.find({ role: 'vendor', shopStatus: 'approved' })
            .select('username shopName shopDescription shopLogo shopBanner socialLinks isVerified');
        res.json(approvedShops);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. GET /api/shops/:id
// ใช้สำหรับดูข้อมูลร้านและรายการสินค้าในร้าน
router.get('/:id', async (req, res) => {
    try {
        const vendorId = req.params.id;
        const shop = await User.findById(vendorId).select('username email role');
        if (!shop || shop.role !== 'vendor') {
            return res.status(404).json({ message: "Shop not found" });
        }
        const products = await Product.find({ vendor: vendorId, isDeleted: { $ne: true } }).populate('category', 'name').sort({ createdAt: -1 });
        res.json({ shop, products });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. PUT /api/shops/:id/approve
// ใช้สำหรับ Admin อนุมัติติร้านค้า
router.put('/:id/approve', protect, authorize('admin'), async (req, res) => {
    try {
        const { status } = req.body; // 'approved', 'suspended', 'pending'
        const shop = await User.findById(req.params.id);
        
        if (!shop || shop.role !== 'vendor') {
            return res.status(404).json({ message: "Vendor not found" });
        }

        shop.shopStatus = status || 'approved';
        if (status === 'approved') shop.isVerified = true;
        
        await shop.save();
        res.json({ message: `Shop status updated to ${shop.shopStatus}`, shopStatus: shop.shopStatus });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. PUT /api/shops/profile
// ใช้สำหรับ Vendor แก้ไขข้อมูลร้านของตัวเอง
router.put('/profile', protect, authorize('vendor'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        const { shopName, shopDescription, shopBanner, shopLogo, socialLinks, bankDetails, taxId } = req.body;

        if (shopName) user.shopName = shopName;
        if (shopDescription) user.shopDescription = shopDescription;
        if (shopBanner) user.shopBanner = shopBanner;
        if (shopLogo) user.shopLogo = shopLogo;
        if (socialLinks) user.socialLinks = { ...user.socialLinks, ...socialLinks };
        if (bankDetails) user.bankDetails = { ...user.bankDetails, ...bankDetails };
        if (taxId) user.taxId = taxId;

        await user.save();
        res.json({ message: "Shop profile updated successfully", shop: user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
