import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const LANGUAGES = [
  { code: 'en', name: 'English - EN', native: 'English' },
  { code: 'th', name: 'ไทย - TH', native: 'Thai' },
  { code: 'cn', name: '中文 (简体) - ZH', native: 'Chinese' },
  { code: 'jp', name: '日本語 - JP', native: 'Japanese' },
  { code: 'ru', name: 'Русский - RU', native: 'Russian' },
  { code: 'de', name: 'Deutsch - DE', native: 'German' },
  { code: 'fr', name: 'Français - FR', native: 'French' },
];

export const CURRENCIES = [
  { code: 'THB', symbol: '฿', name: 'Thai Baht', rate: 1 },
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 35.0 },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', rate: 4.85 },
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 38.2 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 0.23 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 44.5 },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble', rate: 0.38 },
];

// Translation Dictionary (Elite 2.8)
const translations = {
  en: {
    dashboard: "Dashboard",
    seller_center: "Seller Center",
    admin_hub: "Admin Hub",
    store_insights: "Store Insights",
    my_collection: "My Collection",
    fulfillment: "Fulfillment Hub",
    settings: "Settings",
    logout: "Logout",
    today_revenue: "Today's Revenue",
    monthly_revenue: "Monthly Revenue",
    yearly_revenue: "Annual Revenue",
    global_gtv: "Global GTV",
    tax_collected: "Tax Collected",
    shipping_total: "Shipping Fees",
    sold_by: "Sold by",
    scarcity: "units in global inventory",
    add_to_cart: "Add to Cart",
    checkout: "Checkout",
    total: "Total",
    place_order: "Confirm Global Payment",
    tracking_number: "Tracking Number",
    tax_invoice: "Request Tax Invoice",
    language_settings: "Language Settings",
    currency_settings: "Currency Settings",
    save_preferences: "Save Global Preferences",
    explore_products: "Explore Products",
    explore_subtitle: "Find everything you need right here",
    search_products: "Search products...",
    no_products_found: "No products match your search",
    try_different_keyword: "Please try a different keyword or category.",
    error_fetching_data: "Error fetching data",
    added_to_cart: "Added to cart!",
    shop_profile: "Shop Profile",
    explore_shop_products: "Explore all products from this vendor",
    no_products_available: "No products available",
    shop_empty: "This shop hasn't listed any products yet.",
    back_to_home: "Back to Home",
    elite_verified: "Elite Verified",
    loading: "Loading...",
    verification_settings: "Identity Verification",
    verification_desc: "Secure your account and gain the Elite badge by verifying your identity.",
    status: "Status",
    verified: "Verified",
    unverified: "Unverified",
    verify_now: "Verify Now",
    seller_subtitle: "Live Shop Intelligence & Global Fulfillment",
    add_design: "+ Add Design",
    recent_activity: "Recent Activity",
    system_synced: "System synced with Global Logistics Network. No critical alerts.",
    ref: "Ref",
    recipient: "Recipient",
    action: "Action",
    label: "Label",
    fulfill: "Fulfill",
    shipped: "SHIPPED",
    awaiting: "AWAITING",
    product_name: "Enter product name:",
    product_price: "Enter price:",
    product_desc: "Enter description:",
    add_success: "Product added successfully! 🌍",
    add_failed: "Failed to add product."
  },
  th: {
    dashboard: "แดชบอร์ด",
    seller_center: "ศูนย์ผู้ขาย",
    admin_hub: "ศูนย์แอดมิน",
    store_insights: "วิเคราะห์ร้านค้า",
    my_collection: "คอลเลกชันของฉัน",
    fulfillment: "ศูนย์ส่งสินค้า",
    settings: "ตั้งค่า",
    logout: "ออกจากระบบ",
    today_revenue: "รายได้วันนี้",
    monthly_revenue: "รายได้เดือนนี้",
    yearly_revenue: "รายได้รายปี",
    global_gtv: "ยอดขายรวม (GTV)",
    tax_collected: "ภาษีสะสม",
    shipping_total: "ค่าขนส่งสะสม",
    sold_by: "จำหน่ายโดย",
    scarcity: "ชิ้นในสต็อกสากล",
    add_to_cart: "หยิบใส่ตะกร้า",
    checkout: "ชำระเงิน",
    total: "ยอดรวม",
    place_order: "ยืนยันการชำระเงิน",
    tracking_number: "เลขพัสดุ",
    tax_invoice: "ขอใบกำกับภาษี",
    language_settings: "ตั้งค่าภาษา",
    currency_settings: "ตั้งค่าสกุลเงิน",
    save_preferences: "บันทึกการตั้งค่า",
    explore_products: "สำรวจสินค้า",
    explore_subtitle: "ค้นหาสิ่งที่คุณต้องการได้ที่นี่",
    search_products: "ค้นหาสินค้า...",
    no_products_found: "ไม่พบสินค้าที่ตรงกับการค้นหา",
    try_different_keyword: "กรุณาลองเปลี่ยนคำค้นหาหรือหมวดหมู่",
    error_fetching_data: "เกิดข้อผิดพลาดในการโหลดข้อมูล",
    added_to_cart: "เพิ่มลงตะกร้าแล้ว!",
    shop_profile: "โปรไฟล์ร้านค้า",
    explore_shop_products: "สำรวจสินค้าทั้งหมดจากผู้ขายนี้",
    no_products_available: "ไม่มีสินค้า",
    shop_empty: "ร้านค้านี้ยังไม่ได้ลงสินค้า",
    back_to_home: "กลับหน้าหลัก",
    elite_verified: "ผู้ขายยืนยันตัวตน (Elite)",
    loading: "กำลังโหลด...",
    verification_settings: "ยืนยันตัวตน (KYC)",
    verification_desc: "ยืนยันตัวตนเพื่อรักษาความปลอดภัยและรับป้ายสัญลักษณ์ Elite",
    status: "สถานะ",
    verified: "ยืนยันแล้ว",
    unverified: "ยังไม่ยืนยัน",
    verify_now: "ยืนยันตัวตนเลย",
    seller_subtitle: "ข้อมูลอัจฉริยะร้านค้าและระบบจัดการจัดส่งระดับโลก",
    add_design: "+ เพิ่มสินค้า",
    recent_activity: "กิจกรรมล่าสุด",
    system_synced: "ระบบเชื่อมต่อกับเครือข่ายโลจิสติกส์แล้ว ไม่มีข้อผิดพลาดใดๆ",
    ref: "อ้างอิง",
    recipient: "ผู้รับ",
    action: "จัดการ",
    label: "พิมพ์ใบปะหน้า",
    fulfill: "จัดส่ง",
    shipped: "จัดส่งแล้ว",
    awaiting: "รอการจัดส่ง",
    product_name: "กรอกชื่อสินค้า:",
    product_price: "กรอกราคาสินค้า:",
    product_desc: "กรอกรายละเอียดสินค้า:",
    add_success: "เพิ่มสินค้าเข้าร้านค้าของคุณสำเร็จ! ✨",
    add_failed: "เกิดข้อผิดพลาดในการเพิ่มสินค้า"
  },
  cn: {
    dashboard: "仪表板",
    seller_center: "卖家中心",
    admin_hub: "管理中心",
    store_insights: "店铺洞察",
    my_collection: "我的收藏",
    fulfillment: "物流中心",
    settings: "设置",
    logout: "登出",
    today_revenue: "今日收入",
    monthly_revenue: "本月收入",
    yearly_revenue: "年收入",
    global_gtv: "全球交易总额",
    tax_collected: "已收税款",
    shipping_total: "运费",
    sold_by: "卖家",
    scarcity: "件全球库存",
    add_to_cart: "加入购物车",
    checkout: "结账",
    total: "总计",
    place_order: "确认全球付款",
    tracking_number: "物流单号",
    tax_invoice: "申请税务发票",
    language_settings: "语言设置",
    currency_settings: "货币设置",
    save_preferences: "保存全球偏好",
    explore_products: "探索商品",
    explore_subtitle: "在这里找到您需要的一切",
    search_products: "搜索商品...",
    no_products_found: "没有符合您搜索的商品",
    try_different_keyword: "请尝试不同的关键字或类别。",
    error_fetching_data: "获取数据时出错",
    added_to_cart: "已加入购物车！",
    shop_profile: "店铺主页",
    explore_shop_products: "探索此供应商的所有商品",
    no_products_available: "暂无商品",
    shop_empty: "该店铺尚未上架任何商品。",
    back_to_home: "返回首页",
    elite_verified: "精英认证",
    loading: "加载中..."
  },
  jp: {
    language_settings: "言語設定",
    explore_products: "商品を見る",
    explore_subtitle: "必要なものはすべてここで見つかります",
    search_products: "商品を検索...",
    add_to_cart: "カートに追加",
    checkout: "支払い",
    loading: "読み込み中..."
  },
  // Placeholders for other languages (using EN mapping for MVP speed, can be expanded)
  default: (lang) => translations['en'] 
};

export const SettingsProvider = ({ children }) => {
  const [language, setLanguage] = useState(localStorage.getItem('elite_lang') || 'th');
  const [currency, setCurrency] = useState(localStorage.getItem('elite_curr') || 'THB');

  useEffect(() => {
    localStorage.setItem('elite_lang', language);
    localStorage.setItem('elite_curr', currency);
  }, [language, currency]);

  const t = (key) => {
    return (translations[language] || translations['en'])[key] || key;
  };

  const formatPrice = (amountInTHB) => {
    const curr = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
    const converted = amountInTHB / curr.rate;
    
    return new Intl.NumberFormat(language === 'th' ? 'th-TH' : 'en-US', {
      style: 'currency',
      currency: curr.code,
    }).format(converted);
  };

  const convertPrice = (amountInTHB) => {
    const curr = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
    return (amountInTHB / curr.rate).toFixed(2);
  };

  return (
    <SettingsContext.Provider value={{ language, setLanguage, currency, setCurrency, t, formatPrice, convertPrice }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
