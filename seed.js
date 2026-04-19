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

        // 2. สร้าง Categories
        const catElectronics = new Category({ name: 'Electronics', description: 'Gadgets and electronic devices' });
        const catFashion = new Category({ name: 'Fashion', description: 'Clothing and apparel' });
        await catElectronics.save();
        await catFashion.save();

        // 3. สร้าง Users
        const adminUser = new User({
            username: 'Admin',
            email: 'admin@vendor.com',
            password: 'password123',
            role: 'admin'
        });

        const vendorUser1 = new User({
            username: 'TechZone',
            email: 'techzone@vendor.com',
            password: 'password123',
            role: 'vendor'
        });

        const vendorUser2 = new User({
            username: 'StyleHub',
            email: 'stylehub@vendor.com',
            password: 'password123',
            role: 'vendor'
        });

        const customerUser = new User({
            username: 'Customer',
            email: 'customer@test.com',
            password: 'password123',
            role: 'customer'
        });

        await adminUser.save();
        await vendorUser1.save();
        await vendorUser2.save();
        await customerUser.save();

        // 4. สร้าง Products
        const product1 = new Product({
            name: "Premium Cotton T-Shirt",
            description: "เสื้อยืดผ้าคอตตอนพรีเมียม นุ่มสบาย ระบายอากาศดี",
            price: 890,
            stock: 50,
            vendor: vendorUser2._id,
            category: catFashion._id,
            images: ["/images/tshirt.png"]
        });

        const product2 = new Product({
            name: "Wireless Headphones",
            description: "หูฟังไร้สายเสียงคมชัด Active Noise Cancelling",
            price: 2990,
            stock: 45,
            vendor: vendorUser1._id,
            category: catElectronics._id,
            images: ["/images/headphones.png"]
        });

        await product1.save();
        await product2.save();

        console.log('✅ บันทึกข้อมูลทดสอบลงใน Database สำเร็จแล้ว!');
        
        // จบการทำงาน
        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        process.exit(1);
    }
};

seedDB();
