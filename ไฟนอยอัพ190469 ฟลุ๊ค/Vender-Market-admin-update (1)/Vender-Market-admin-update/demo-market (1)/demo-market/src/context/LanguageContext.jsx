import { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

const translations = {
  TH: {
    "Home": "หน้าแรก",
    "Dashboard": "แดชบอร์ดร้านค้า",
    "Admin": "แอดมิน",
    "Login": "เข้าสู่ระบบ",
    "Sign Up": "สมัครสมาชิก",
    "Logout": "ออกจากระบบ",
    "Listed recently": "สินค้ามาใหม่",
    "Discover amazing products.": "ค้นพบสินค้ามากมาย",
    "Find exciting goods.": "หาสินค้าที่คุณถูกใจ",
    "What are you looking for?": "คุณกำลังมองหาอะไรอยู่?",
    "Search products...": "ค้นหาสินค้า...",
    "Add to Cart": "เพิ่มลงตะกร้า",
    "Checkout": "ชำระเงิน",
    "No products found": "ไม่พบสินค้า",
    "Try adjusting your search or filter": "ลองเปลี่ยนคำค้นหาหรือตัวกรอง",
    "All": "ทั้งหมด",
    "Men": "ผู้ชาย",
    "Women": "ผู้หญิง",
    "Shoes": "รองเท้า",
    "Accessories": "เครื่องประดับ",
    "Shirts": "เสื้อ",
    "Pants": "กางเกง",
    "Watches": "นาฬิกา",
    "Necklaces": "สร้อย",
    "Hats": "หมวก",
    "Loading products...": "กำลังโหลดสินค้า...",
    "ราคาสูงสุด": "ราคาสูงสุด",
    "ค้นหา...": "ค้นหา..."
  },
  EN: {
    "Home": "Home",
    "Dashboard": "Dashboard",
    "Admin": "Admin",
    "Login": "Login",
    "Sign Up": "Sign Up",
    "Logout": "Logout",
    "Listed recently": "Listed recently",
    "Discover amazing products.": "Discover amazing products.",
    "Find exciting goods.": "Find exciting goods.",
    "What are you looking for?": "What are you looking for?",
    "Search products...": "Search products...",
    "Add to Cart": "Add to Cart",
    "Checkout": "Checkout",
    "No products found": "No products found",
    "Try adjusting your search or filter": "Try adjusting your search or filter",
    "All": "All",
    "Men": "Men",
    "Women": "Women",
    "Shoes": "Shoes",
    "Accessories": "Accessories",
    "Shirts": "Shirts",
    "Pants": "Pants",
    "Watches": "Watches",
    "Necklaces": "Necklaces",
    "Hats": "Hats",
    "Loading products...": "Loading products...",
    "ราคาสูงสุด": "Max Price",
    "ค้นหา...": "Search..."
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('app_lang') || 'TH');

  const toggleLang = () => {
    const nextLang = lang === 'TH' ? 'EN' : 'TH';
    setLang(nextLang);
    localStorage.setItem('app_lang', nextLang);
  };

  const t = (key) => {
    const activeDict = translations[lang] || translations['EN'];
    return activeDict[key] || key; 
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
