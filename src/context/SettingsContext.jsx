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
