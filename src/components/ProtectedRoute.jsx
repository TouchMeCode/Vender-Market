import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// คอมโพเนนต์สำหรับกัน route — ถ้ายังไม่ login หรือ role ไม่ตรง จะถูก redirect ออก
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  const location = useLocation();

  // ถ้ายังไม่ได้ login → ไปหน้า Login พร้อมส่ง state location ไปด้วย
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ถ้ามีการระบุ role ที่อนุญาต แต่ role ของ user ไม่ตรง → กลับหน้าหลัก
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // ผ่านเงื่อนไขทั้งหมด → แสดงเนื้อหาตามปกติ
  return children;
}
