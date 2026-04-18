import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

// TODO (ฟลุ๊ค - Frontend): หน้าร้านค้า (Shop View)
// 1. ดึง :id ของร้านค้าจากพารามิเตอร์ URL
// 2. ใช้ useEffect ดึงข้อมูล: GET /api/shops/:id (จะได้ข้อมูลร้าน และ products[] ในร้านนั้น)
// 3. แสดง Profile ของร้าน และวนลูปแสดงสินค้าทั้งหมดในร้าน

export default function ShopProfile() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);

  useEffect(() => {
    // TODO (ฟลุ๊ค): fetch(\`/api/shops/\${id}\`)
  }, [id]);

  return (
    <div className="page-container">
      <h1>Shop: {id}</h1>
      <p>Working on UI...</p>
    </div>
  );
}
