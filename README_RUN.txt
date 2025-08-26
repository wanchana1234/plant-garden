พร้อมใช้ทุกฟีเจอร์: Login เดิม + Google OAuth + ส่งอีเมล + หน้า 'ตั้งค่า/ความชื้น'

วิธีรัน
1) npm install
2) คัดลอก .env.example เป็น .env แล้วใส่ค่าจริง (ห้าม commit)
3) node server.js
4) เปิด http://localhost:3006  (ถ้าชนจะเลื่อนไปพอร์ตถัดไปอัตโนมัติ)

เส้นทางสำคัญ
- /index.html           หน้าเข้าสู่ระบบ (ฟอร์มเดิม เชื่อม /login)
- /dashboard.html       ต้องล็อกอิน
- /settings.html        (หรือ /setting.html) หน้าความชื้น + เกณฑ์ + ส่งอีเมล
- /api/email/health     ตรวจ SMTP
- /api/test-email       ส่งไป ALERT_TO
- /api/test-email/custom ส่งตาม To/Subject/HTML

หมายเหตุ
- Google OAuth จะใช้ callback ตาม host/port ปัจจุบันอัตโนมัติ ถ้าไม่กำหนด GOOGLE_CALLBACK_URL
- สำหรับ Gmail ต้องใช้ App Password และ FROM ให้ตรงกับบัญชี SMTP