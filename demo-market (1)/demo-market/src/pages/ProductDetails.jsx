import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

// TODO (ฟลุ๊ค - Frontend): หน้ารายละเอียดสินค้า (Product Detail)
// 1. ดึง :id จากพารามิเตอร์ URL
// 2. ใช้ useEffect เพื่อดึงข้อมูล API: GET /api/products/:id
// 3. แสดงรูปภาพ, ราคา, ข้อมูลร้าน, จำนวนคงเหลือ
// 4. สร้างปุ่ม Add to Cart ให้เพิ่มสินค้านี้ลงในตะกร้า

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // TODO (ฟลุ๊ค): fetch(\`/api/products/\${id}\`)
  }, [id]);

  return (
    <div className="page-container">
      <h1>Product Details: {id}</h1>
      <p>Working on UI...</p>
    </div>
  );
}
