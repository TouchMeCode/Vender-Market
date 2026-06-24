# Vender Market

Vender Market เป็นโครงงานระบบตลาดออนไลน์สำหรับผู้ขายสินค้าและผู้ซื้อสินค้า พัฒนาด้วย React/Vite สำหรับฝั่งผู้ใช้ และ Node.js/Express/MongoDB สำหรับ API เพื่อรองรับการค้นหาสินค้า ตะกร้าสินค้า คำสั่งซื้อ ร้านค้า ผู้ขาย และหน้าผู้ดูแลระบบ

## รายละเอียดโครงงาน

ระบบนี้ออกแบบให้เป็น marketplace ที่ผู้ซื้อสามารถเลือกชมสินค้า เพิ่มสินค้าลงตะกร้า และติดตามคำสั่งซื้อ ส่วนผู้ขายสามารถจัดการสินค้าและดูภาพรวมร้านค้าได้ ขณะที่ผู้ดูแลระบบสามารถตรวจสอบร้านค้า ผู้ใช้ และรายการสำคัญของแพลตฟอร์ม

## สมาชิกกลุ่ม

- 67159957 paloch

## ข้อมูลการส่งงาน

- ครั้งที่: w1
- กลุ่ม: T003
- รหัสนักศึกษา: 67159957
- ชื่อ: paloch
- ชื่อไฟล์หลักฐานหลังผ่านการประเมิน: `w1_T003_67159957_paloch.pdf`

## เทคโนโลยีที่ใช้

- React
- Vite
- JavaScript
- CSS / Tailwind CSS
- Node.js
- Express
- MongoDB / Mongoose
- Git และ GitHub
- GitHub Pages

## คุณสมบัติหลัก

- แสดงรายการสินค้าและรายละเอียดสินค้า
- ค้นหาและกรองสินค้า
- เพิ่มสินค้าลงตะกร้า
- ระบบเข้าสู่ระบบและสมัครสมาชิก
- หน้าจัดการร้านค้าสำหรับผู้ขาย
- หน้าแผงควบคุมสำหรับผู้ดูแลระบบ
- รองรับการแสดงผลบน GitHub Pages ด้วยข้อมูลตัวอย่างเมื่อไม่ได้เชื่อมต่อ backend

## วิธีติดตั้งและใช้งานในเครื่อง

1. Clone repository

```bash
git clone https://github.com/TouchMeCode/Vender-Market.git
cd Vender-Market
```

2. ติดตั้ง dependencies

```bash
npm install
```

3. สร้างไฟล์ `.env` สำหรับ API และฐานข้อมูลตามเครื่องที่ใช้งาน

```env
VITE_API_URL=http://localhost:5000/api
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

4. รันระบบแบบ development

```bash
npm run dev
```

5. build สำหรับ production

```bash
npm run build
```

## GitHub Repository

https://github.com/TouchMeCode/Vender-Market

## GitHub Pages

https://touchmecode.github.io/Vender-Market/

## Checklist สำหรับส่งงาน CSI204

### GitHub

- [x] สร้าง Repository แล้ว
- [x] Push โครงงานขึ้น GitHub แล้ว
- [x] มีไฟล์ README.md สำหรับเอกสารโครงงานแบบ Markdown
- [x] มี branch `gh-pages` สำหรับเผยแพร่ GitHub Pages

### Markdown

- [x] มีชื่อโครงงาน
- [x] มีรายละเอียดระบบ
- [x] มีเทคโนโลยีที่ใช้
- [x] มีวิธีติดตั้งและใช้งาน
- [x] แก้ไขรายชื่อสมาชิกกลุ่มให้เป็นข้อมูลจริง

### GitHub Pages

- [x] ตั้งค่าให้ build หน้าเว็บด้วย Vite
- [x] ตั้งค่า asset path สำหรับ repository `Vender-Market`
- [x] ตั้งค่า Pages source เป็น branch `gh-pages` โฟลเดอร์ `/`
- [x] เตรียม URL GitHub Pages สำหรับส่งงาน

## รูปแบบหลักฐานการส่งงาน

หลังนำเสนอผลงานและผ่านการประเมินจากอาจารย์ผู้สอน ให้บันทึกหลักฐานการส่งงานเป็น PDF และตั้งชื่อไฟล์ตามรูปแบบ:

```text
w[ครั้งที่]_T[กลุ่ม]_[รหัสนักศึกษา]_[ชื่อ].pdf
```

ตัวอย่าง:

```text
w1_T001_67001234_Thinnaphat.pdf
```

ชื่อไฟล์สำหรับงานนี้:

```text
w1_T003_67159957_paloch.pdf
```
