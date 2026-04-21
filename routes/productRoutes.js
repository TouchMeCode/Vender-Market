const express = require('express'); // ดึง Express Framework มาใช้งาน
const router = express.Router(); // สร้างตัวจัดการเส้นทาง (Router)
const Product = require('../models/Product'); // ดึง Model ของ Product มาใช้งาน
const Category = require('../models/Category'); // ดึง Model ของ Category (หมวดหมู่สินค้า)
const User = require('../models/User'); // ดึง Model ของ User (เพื่อหาข้อมูลผู้ขาย)
const Review = require('../models/Review'); // ดึง Model ของ Review มาใช้งาน (Elite Standalone)

// GET all products: ดึงข้อมูลสินค้าทั้งหมด
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await Product.countDocuments();
        
        // หาข้อมูลสินค้าทั้งหมด พร้อมดึงข้อมูลผู้ขาย (ชื่อ/อีเมล) และชื่อหมวดหมู่มาโชว์ด้วย (.populate)
        const products = await Product.find()
            .populate('vendor', 'username email') // ดึงข้อมูลเฉพาะชื่อและอีเมลของผู้ขาย
            .populate('category', 'name') // ดึงข้อมูลเฉพาะชื่อหมวดหมู่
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
            data: products
        });
    } catch (error) {
        res.status(500).json({ message: error.message }); // ถ้าพัง ส่ง error 500
    }
});

// GET /categories: ดึงรายการหมวดหมู่สินค้าทั้งหมด (สำหรับใช้ในเมนูเลือก dropdown)
router.get('/categories', async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 }); // ดึงหมวดหมู่และเรียงตามชื่อ ก-ฮ
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /vendors: ดึงรายชื่อผู้ขายทั้งหมด (สำหรับใช้ในเมนูเลือก dropdown)
router.get('/vendors', async (req, res) => {
    try {
        // หา User ที่มีบทบาทเป็น 'vendor' เท่านั้น และเลือกเฉพาะชื่อกับอีเมล
        const vendors = await User.find({ role: 'vendor' }).select('username email').sort({ username: 1 });
        res.json(vendors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /vendor: ดึงข้อมูลสินค้าเฉพาะของ Vendor ที่ล็อกอินอยู่
const { protect, authorize } = require('../middleware/authMiddleware');
router.get('/vendor', protect, authorize('vendor'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await Product.countDocuments({ vendor: req.user.id });
        const products = await Product.find({ vendor: req.user.id })
            .populate('category', 'name')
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
            data: products
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET product by ID: ดึงข้อมูลสินค้าทีละชิ้น
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('vendor', 'username email')
            .populate('category', 'name');
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /:id (Update product details)
// ตรวจสอบและอัปเดตข้อมูลสินค้าทั้งหมด
router.patch('/:id', protect, authorize('vendor'), async (req, res) => {
    try {
        const { name, description, price, stock, category, images } = req.body;
        
        // Verify ownership before updating
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        if (product.vendor.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Unauthorized: You can only edit your own products.' });
        }

        // ค้นหาและอัปเดตข้อมูลที่ส่งมา
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id, 
            { name, description, price, stock, category, images }, 
            { new: true, runValidators: true }
        ).populate('vendor', 'username email').populate('category', 'name');

        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// POST /:id/reviews (Add a standalone review)
router.post('/:id/reviews', protect, async (req, res) => {
    try {
        const { rating, comment, images } = req.body;
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // เช็คว่าเคยรีวิวไปแล้วหรือยัง แบบเช็คใน standalone collection
        const alreadyReviewed = await Review.findOne({
            product: req.params.id,
            user: req.user.id
        });

        if (alreadyReviewed) {
            return res.status(400).json({ message: 'คุณเคยรีวิวสินค้านี้ไปแล้วครับ' });
        }

        // สร้างรีวิวใหม่
        const review = new Review({
            product: req.params.id,
            user: req.user.id,
            rating: Number(rating),
            comment,
            images: images || []
        });

        await review.save();

        // ---------------------------------------------------
        // [Elite Optimization] Recalculate Product Stats
        // ---------------------------------------------------
        const reviews = await Review.find({ product: req.params.id });
        product.numReviews = reviews.length;
        product.avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

        await product.save();
        res.status(201).json({ message: 'บันทึกรีวิวเรียบร้อยแล้ว!', review });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /:id/reviews (Get all reviews for a product)
router.get('/:id/reviews', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const count = await Review.countDocuments({ product: req.params.id });
        const reviews = await Review.find({ product: req.params.id })
            .populate('user', 'username shopName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            count,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /reviews/:id/vote (Vote review as helpful)
router.patch('/reviews/:id/vote', protect, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: "Review not found" });

        // ป้องกันการกดย้ำ
        if (review.votedUsers.includes(req.user.id)) {
            return res.status(400).json({ message: "คุณเคยกดไปแล้วครับ" });
        }

        review.votedUsers.push(req.user.id);
        review.helpfulVotes += 1;
        await review.save();

        res.json({ success: true, helpfulVotes: review.helpfulVotes });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /: สร้างสินค้าใหม่ (เฉพาะ Vendor)
router.post('/', protect, authorize('vendor'), async (req, res) => {
    try {
        const { name, description, price, stock, category, images, attributes, variants } = req.body;
        
        const product = new Product({
            name,
            description,
            price,
            stock,
            category,
            images,
            attributes,
            variants,
            vendor: req.user.id // ผูกกับคนสร้างที่ล็อกอินอยู่
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE /:id (Delete product)
router.delete('/:id', protect, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Allow deletion if user is admin OR the vendor who owns the product
        if (req.user.role !== 'admin' && product.vendor.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Unauthorized: You can only delete your own products.' });
        }

        await product.deleteOne();
        res.json({ message: 'Product removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
