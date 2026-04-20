const mongoose = require('mongoose');
require('dotenv').config();

// นำเข้าโมเดล
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');

const seedDB = async () => {
    try {
        // 1. เชื่อมต่อ MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ เชื่อมต่อ MongoDB สำเร็จ');

        // Clear existing data
        await User.deleteMany();
        await Product.deleteMany();
        await Category.deleteMany();
        console.log('🗑️ ล้างข้อมูลเก่าเรียบร้อย');

        // 2. สร้าง Categories (Fashion Focused)
        const categories = [
            { name: 'Luxury Wear', description: 'Premium designer clothing' },
            { name: 'Streetwear', description: 'Trendy urban fashion' },
            { name: 'Accessories', description: 'Watches, bags, and jewelry' },
            { name: 'Footwear', description: 'Sneakers and formal shoes' }
        ];
        const savedCategories = await Category.insertMany(categories);
        console.log('✅ สร้างหมวดหมู่แฟชั่นแล้ว');

        // 3. สร้าง Users
        // รหัสผ่านคือ 'password123' ทั้งหมด (จะถูก Hash อัตโนมัติโดย User Model hook)
        const adminUser = await User.create({
            username: 'Admin Admin',
            email: 'admin@vendor.com',
            password: 'password123',
            role: 'admin'
        });

        const vendor1 = await User.create({
            username: 'TechStyle Co.',
            email: 'techzone@vendor.com',
            password: 'password123',
            role: 'vendor'
        });

        const vendor2 = await User.create({
            username: 'Urban Hype',
            email: 'stylehub@vendor.com',
            password: 'password123',
            role: 'vendor'
        });

        const customer = await User.create({
            username: 'Test Customer',
            email: 'customer@test.com',
            password: 'password123',
            role: 'customer'
        });

        console.log('✅ สร้างบัญชีผู้ใช้ทดสอบแล้ว (รหัสผ่าน: password123)');

        // 4. สร้าง Products (Fashion Elite)
        const products = [
            {
                name: "Limited Edition Chronograph",
                description: "Luxury watch with sapphire crystal and automatic movement.",
                price: 15900,
                stock: 10,
                vendor: vendor1._id,
                category: savedCategories[2]._id,
                images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"]
            },
            {
                name: "Retro High-Top Sneakers",
                description: "Classic streetwear essential with modern comfort technology.",
                price: 4500,
                stock: 25,
                vendor: vendor2._id,
                category: savedCategories[3]._id,
                images: ["https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800"]
            },
            {
                name: "Premium Leather Messenger Bag",
                description: "Handcrafted Italian leather bag for professionals.",
                price: 7200,
                stock: 15,
                vendor: vendor1._id,
                category: savedCategories[2]._id,
                images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800"]
            },
            {
                name: "Oversized Streetwear Hoodie",
                description: "Heavyweight cotton hoodie with minimalist graphic design.",
                price: 1890,
                stock: 60,
                vendor: vendor2._id,
                category: savedCategories[1]._id,
                images: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800"]
            },
            {
                name: "Silk Evening Gown",
                description: "Elegant black silk dress for formal occasions.",
                price: 12500,
                stock: 5,
                vendor: vendor2._id,
                category: savedCategories[0]._id,
                images: ["https://images.unsplash.com/photo-1539008835154-33321e17c76a?w=800"]
            }
        ];

        await Product.insertMany(products);
        console.log('✅ บันทึกสินค้าแฟชั่น Elite สำเร็จแล้ว!');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        process.exit(1);
    }
};

seedDB();
