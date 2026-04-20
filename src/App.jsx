import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

/* =====================================================================
  🎯 TODO (ฟลุ๊ค - Frontend): ภาพรวมสิ่งที่ฟลุ๊คต้องทำให้เว็บสวยและใช้งานได้จริง
  
  1. การจัดการ State & UI (สำคัญมากเพื่อไม่ให้เว็บพัง):
     - loading state: เวลา fetch API ต้องมี Spinner หมุนๆ ห้ามให้ user กดรัวๆ
     - error handling: ถ้า API ล่ม หรือเน็ตหลุด ต้องมีคำเตือนแจ้งลูกค้า (Toast Notification)
     - Empty states: ถ้าร้านค้าไม่มีสินค้า หรือตะกร้าว่าง ต้องมีกราฟิกน่ารักๆ บอกว่าไม่มีของ
  2. การแสดงผล (UX/UI):
     - รูปภาพ: ต้องใช้ object-fit: cover เพื่อไม่ให้รูปเบี้ยว
     - ฟอร์มกรอกข้อมูล: ต้องมี Regex เช็คอีเมล และเช็ครหัสผ่านให้ตรงกันก่อนกดส่ง (Validation)
  3. ฟังก์ชันในอนาคตที่ควรทำเพิ่ม:
     - Pagination: ถ้าของเยอะเกิน 20 ชิ้น ควรทำปุ่ม Load More หรือแบ่งหน้า
     - Image Upload Preview: ตอน Vendor เลือกลงรูปสินค้า ต้องโชว์รูปตัวอย่างก่อนกดเซฟ
===================================================================== */

// หน้าต่างๆ
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import VendorDashboard from "./pages/VendorDashboard";
import AdminPanel from "./pages/AdminPanel";

// TODO (ฟลุ๊ค - Frontend): หน้าที่เพิ่งสร้างโครงร่างไว้ให้
import ProductsSearch from "./pages/ProductsSearch";
import ProductDetails from "./pages/ProductDetails";
import ShopProfile from "./pages/ShopProfile";
import CartPage from "./pages/CartPage";
import MyOrders from "./pages/MyOrders";

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            {/* Navbar แสดงทุกหน้า */}
            <Navbar />

            {/* กำหนดเส้นทางทั้งหมด */}
            <Routes>
              {/* หน้าที่ทุกคนเข้าได้ */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* TODO (ฟลุ๊ค - Frontend): หน้าที่เพิ่งเพิ่มเข้าไปตามเอกสาร */}
              <Route path="/products" element={<ProductsSearch />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/shops/:id" element={<ShopProfile />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/my-orders" element={
                <ProtectedRoute>
                  <MyOrders />
                </ProtectedRoute>
              } />

              {/* หน้าที่ต้อง login ก่อน */}
              <Route path="/checkout" element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              } />

              {/* หน้าเฉพาะ vendor เท่านั้น */}
              <Route path="/vendor" element={
                <ProtectedRoute allowedRoles={["vendor"]}>
                  <VendorDashboard />
                </ProtectedRoute>
              } />

              {/* หน้าเฉพาะ admin เท่านั้น */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPanel />
                </ProtectedRoute>
              } />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
