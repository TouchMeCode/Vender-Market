import React, { useState, useEffect } from 'react';

// TODO (ฟลุ๊ค - Frontend): หน้าค้นหาสินค้า (Products Search)
// 1. ใช้ useEffect เพื่อดึงข้อมูล: GET /api/products
// 2. ทำระบบค้นหา กรอกข้อความแล้ว กรองข้อมูล (ถ้าให้ดีส่ง ?category= ไปกรองที่ Backend ได้เลย)
// 3. แสดงผลในรูปแบบ Grid หรือ List

export default function ProductsSearch() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // TODO (ฟลุ๊ค): fetch('/api/products')
  }, []);

  return (
    <div className="page-container">
      <h1>All Products / Search</h1>
      <p>Working on UI...</p>
    </div>
  );
}
