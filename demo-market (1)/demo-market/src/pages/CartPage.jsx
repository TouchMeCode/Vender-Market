import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

// TODO (ฟลุ๊ค - Frontend): หน้าตะกร้าสินค้า
// 1. นำ state หรือข้อมูลตะกร้ามาโชว์ (ปัจจุบันใช้จาก CartContext)
// 2. จัดกลุ่มสินค้าให้แสดงแยกตาม "ร้านค้า" เพื่อให้ลูกค้าเห็นชัดเจน
// 3. สร้างปุ่มไปหน้า Checkout

export default function CartPage() {
  const { items, total } = useCart();
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <h1>Your Cart</h1>
      {/* TODO (ฟลุ๊ค): วาด UI ตะกร้าสินค้า และปุ่ม Checkout ต่อ */}
      <p>Total: ฿{total}</p>
      <button onClick={() => navigate('/checkout')}>Checkout</button>
    </div>
  );
}
