import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // โหลดข้อมูล user จาก localStorage ตอนเปิดเพจ
  useEffect(() => {
    const saved = localStorage.getItem("vendorhub_user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem("vendorhub_user");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  // ฟังก์ชัน Login
  const login = async (email, password) => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "เข้าสู่ระบบไม่สำเร็จ");
      }

      const userData = {
        id: data._id,
        email: data.email,
        role: data.role,
        token: data.token,
        name: data.username,
      };

      setUser(userData);
      localStorage.setItem("vendorhub_user", JSON.stringify(userData));
      localStorage.setItem("vendorhub_token", userData.token);
      localStorage.setItem("vendorhub_role", userData.role);

      console.log("✅ Login สำเร็จ:", userData);
      return userData;
    } catch (err) {
      console.error("❌ Login error:", err);
      throw err;
    }
  };

  const register = async (name, email, password, role = "customer") => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, email, password, role })
      });
      
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "สมัครสมาชิกไม่สำเร็จ");
      }
      
      const userData = {
        name: data.username,
        email: data.email,
        role: data.role,
        id: data._id,
        token: data.token,
      };

      setUser(userData);
      localStorage.setItem("vendorhub_user", JSON.stringify(userData));
      localStorage.setItem("vendorhub_token", userData.token);
      localStorage.setItem("vendorhub_role", userData.role);

      console.log("✅ สมัครสมาชิกและบันทึกลงฐานข้อมูลสำเร็จ:", userData);
      return userData;
    } catch (err) {
      console.error("❌ Register error:", err);
      throw err;
    }
  };

  // ฟังก์ชัน Logout
  const logout = () => {
    console.log("🚪 Logout:", user?.email);
    setUser(null);
    localStorage.removeItem("vendorhub_user");
    localStorage.removeItem("vendorhub_token");
    localStorage.removeItem("vendorhub_role");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
