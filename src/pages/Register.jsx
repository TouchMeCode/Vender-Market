import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("customer"); // ค่าเริ่มต้นเป็นลูกค้า
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ตรวจสอบข้อมูลเบื้องต้น
    if (!name || !email || !password || !confirmPassword) {
      setError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const userData = await register(name, email, password, role);
      // สมัครสำเร็จ → นำไปหน้าที่เหมาะสมตาม role
      if (userData.role === "vendor") navigate("/vendor");
      else if (userData.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (err) {
      setError("สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {loading && <Spinner text="กำลังสมัครสมาชิก..." />}
      <div className="login-container animate-fade-in">
        <div className="login-header">
          <h1>VendorHub</h1>
          <p className="login-subtitle">สมัครสมาชิกใหม่</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error">{error}</div>}

          {/* ชื่อ */}
          <div className="form-group">
            <label htmlFor="name">ชื่อผู้ใช้งาน</label>
            <input
              id="name"
              type="text"
              placeholder="กรอกชื่อของคุณ"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
            />
          </div>

          {/* อีเมล */}
          <div className="form-group">
            <label htmlFor="reg-email">อีเมล</label>
            <input
              id="reg-email"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          {/* รหัสผ่าน */}
          <div className="form-group">
            <label htmlFor="reg-password">รหัสผ่าน</label>
            <input
              id="reg-password"
              type="password"
              placeholder="อย่างน้อย 6 ตัวอักษร"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              autoComplete="new-password"
            />
          </div>

          {/* ยืนยันรหัสผ่าน */}
          <div className="form-group">
            <label htmlFor="reg-confirm">ยืนยันรหัสผ่าน</label>
            <input
              id="reg-confirm"
              type="password"
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="form-input"
              autoComplete="new-password"
            />
          </div>

          {/* เลือก Role */}
          <div className="form-group">
            <label htmlFor="reg-role">ประเภทบัญชี</label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="form-input"
            >
              <option value="customer">🛒 ลูกค้า (Customer)</option>
              <option value="vendor">🏪 ผู้ขาย (Vendor)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-teal btn-block btn-lg" disabled={loading}>
            {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
          </button>

          <div style={{ textAlign: "center", marginTop: "16px" }}>
            <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>
              มีบัญชีอยู่แล้ว?{" "}
            </span>
            <Link to="/login" style={{ color: "var(--teal)", fontWeight: 600, fontSize: "0.88rem", textDecoration: "none" }}>
              เข้าสู่ระบบ
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
