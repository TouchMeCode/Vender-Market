import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // โหลดข้อมูล user จาก localStorage ตอนเปิดเพจ
  useEffect(() => {
    const saved = localStorage.getItem("vendorhub_user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem("vendorhub_user");
      }
    }
  }, []);

  // ฟังก์ชัน Login
  // TODO: เปลี่ยนเป็นเรียก API จริง เช่น fetch("http://localhost:5000/api/auth/login", ...)
  const login = (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // จำลอง role จากอีเมล (ภายหลังเปลี่ยนเป็นข้อมูลจาก API)
        let role = "customer";
        if (email.toLowerCase().includes("vendor")) role = "vendor";
        else if (email.toLowerCase().includes("admin")) role = "admin";

        const userData = {
          email,
          role,
          token: "fake-jwt-token-" + Date.now(),
          name: email.split("@")[0],
        };

        setUser(userData);
        localStorage.setItem("vendorhub_user", JSON.stringify(userData));
        localStorage.setItem("vendorhub_token", userData.token);
        localStorage.setItem("vendorhub_role", userData.role);

        console.log("✅ Login สำเร็จ:", userData);
        resolve(userData);
      }, 1200);
    });
  };

  const register = async (name, email, password, role = "customer") => {
    try {
      const res = await fetch("http://localhost:5000/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, email, password, role })
      });
      
      if (!res.ok) {
        throw new Error("Failed to register");
      }
      
      const savedUser = await res.json();
      
      const userData = {
        name: savedUser.username,
        email: savedUser.email,
        role: savedUser.role,
        id: savedUser._id,
        token: "fake-jwt-token-" + Date.now(),
      };

      setUser(userData);
      localStorage.setItem("vendorhub_user", JSON.stringify(userData));
      localStorage.setItem("vendorhub_token", userData.token);
      localStorage.setItem("vendorhub_role", userData.role);

      console.log("✅ สมัครสมาชิกและบันทึกลงฐานข้อมูลสำเร็จ:", userData);
      return userData;
    } catch (err) {
      console.warn("❌ Backend unavailable. Using local mock register.", err);
      const userData = {
        name: name,
        email: email,
        role: role,
        id: "local-" + Date.now(),
        token: "fake-jwt-token-" + Date.now(),
      };
      setUser(userData);
      localStorage.setItem("vendorhub_user", JSON.stringify(userData));
      localStorage.setItem("vendorhub_token", userData.token);
      localStorage.setItem("vendorhub_role", userData.role);
      console.log("✅ Mock register success:", userData);
      return userData;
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
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
