const express = require('express'); // ดึง Express Framework มาใช้งาน
const router = express.Router(); // สร้างตัวจัดการเส้นทาง (Router)
const Product = require('../models/Product'); // ดึง Model ของ Product มาใช้งาน
const Category = require('../models/Category'); // ดึง Model ของ Category (หมวดหมู่สินค้า)
const User = require('../models/User'); // ดึง Model ของ User (เพื่อหาข้อมูลผู้ขาย)

// GET all products: ดึงข้อมูลสินค้าทั้งหมด
router.get('/', async (req, res) => {
    try {
        // หาข้อมูลสินค้าทั้งหมด พร้อมดึงข้อมูลผู้ขาย (ชื่อ/อีเมล) และชื่อหมวดหมู่มาโชว์ด้วย (.populate)
        const products = await Product.find()
            .populate('vendor', 'username email') // ดึงข้อมูลเฉพาะชื่อและอีเมลของผู้ขาย
            .populate('category', 'name') // ดึงข้อมูลเฉพาะชื่อหมวดหมู่
            .sort({ createdAt: -1 }); // เรียงลำดับจากสินค้าใหม่ล่าสุด
        res.json(products); // ส่งข้อมูลสินค้ากลับไปให้หน้าบ้าน
    } catch (error) {
        res.status(500).json({ message: error.message }); // ถ้าพัง ส่ง error 500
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

// PATCH /:id/stock: อัปเดตจำนวนสินค้าในสต็อก
// TODO (พลช - Backend): เพิ่ม Auth Middleware ตรวจสอบว่าต้องเป็น Admin หรือ Vendor เจ้าของร้านเท่านั้น ถึงจะแก้สต็อกได้ (เช่น router.patch('/:id/stock', authMiddleware, async (req, res) => {...}) 
router.patch('/:id/stock', async (req, res) => {
    try {
        const { stock } = req.body; // รับจำนวนสต็อกใหม่จาก body
        // ตรวจสอบว่าจำนวนสต็อกต้องไม่ติดลบ
        if (stock < 0) {
             return res.status(400).json({ message: 'Stock cannot be negative' }); 
        }
        // ค้นหาและอัปเดต โดยส่งข้อมูลที่อัปเดตแล้วกลับมาทันที ({ new: true })
        const product = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true })
            .populate('vendor', 'username email')
            .populate('category', 'name');
            
        if (!product) {
            return res.status(404).json({ message: 'Product not found' }); // ถ้าไม่เจอสินค้า
        }
        res.json(product); // ส่งข้อมูลสินค้าที่อัปเดตลูกเรียบร้อยกลับไป
    } catch (error) {
         res.status(500).json({ message: error.message });
    }
});

// POST / (Create a new product): เพิ่มสินค้าใหม่
// TODO (พลช - Backend): เพิ่ม Auth Middleware ตรวจสอบว่าต้องเป็น Admin หรือ Vendor เท่านั้นถึงจะเพิ่มสินค้าได้ 
router.post('/', async (req, res) => {
    try {
        const { name, description, price, stock, vendor, category, images } = req.body; // รับข้อมูลสินค้าใหม่
        // สร้าง Object สินค้าใหม่ตาม Model
        const newProduct = new Product({
            name,
            description,
            price,
            stock: stock || 0, // ถ้าไม่ใส่สต็อก ให้เริ่มที่ 0
            vendor,
            category,
            images: images || [] // ถ้าไม่ใส่รูป ให้เป็น Array ว่าง
        });
        const savedProduct = await newProduct.save(); // บันทึกลง MongoDB
        // ดึงข้อมูลที่บันทึกแล้วมา populate ข้อมูลผู้ขายและหมวดหมู่อีกครั้งเพื่อความสมบูรณ์
        const populated = await Product.findById(savedProduct._id)
            .populate('vendor', 'username email')
            .populate('category', 'name');
        res.status(201).json(populated); // ส่งข้อมูลสินค้าใหม่ที่สร้างเสร็จกลับไป (สถานะ 201)
    } catch (error) {
        res.status(400).json({ message: error.message }); // ถ้ามีข้อผิดพลาด (เช่น ข้อมูลไม่ครบ)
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

// PATCH /:id (Update product details)
// ตรวจสอบและอัปเดตข้อมูลสินค้าทั้งหมด
router.patch('/:id', async (req, res) => {
    try {
        const { name, description, price, stock, category, images } = req.body;
        
        // ค้นหาและอัปเดตข้อมูลที่ส่งมา
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id, 
            { name, description, price, stock, category, images }, 
            { new: true, runValidators: true }
        ).populate('vendor', 'username email').populate('category', 'name');

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// POST /:id/reviews (Add a review)
const { protect } = require('../middleware/authMiddleware');
router.post('/:id/reviews', protect, async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // เช็คว่าเคญรีวิวไปแล้วหรือยัง (Senior Logic: 1 คนรีวิวได้ 1 ครั้งต่อ 1 สินค้า)
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user.id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({ message: 'คุณเคยรีวิวสินค้านี้ไปแล้วครับ' });
        }

        const review = {
            user: req.user.id,
            username: req.user.name || 'Anonymous',
            rating: Number(rating),
            comment,
        };

        product.reviews.push(review);
        product.numReviews = product.reviews.length;
        // คำนวณคะแนนเฉลี่ยใหม่
        product.avgRating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

        await product.save();
        res.status(201).json({ message: 'บันทึกรีวิวเรียบร้อยแล้ว!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE /:id (Delete a product)
// TODO (พลช - Backend): เพิ่ม Auth Middleware ตรวจสอบว่าต้องเป็น Admin หรือ Vendor เจ้าของร้านถึงจะลบได้
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; // ส่งออก Router เพื่อไปใช้งานใน server.js
