# KKU CIS Login App

แอปพลิเคชัน React Native Expo สำหรับการเข้าสู่ระบบผ่าน KKU CIS API

## คุณสมบัติ

- 🔐 หน้าเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
- 🔑 ดึง API Key จาก CIS KKU
- 💾 บันทึกสถานะการเข้าสู่ระบบในเครื่อง
- 🏠 หน้า Home หลังเข้าสู่ระบบสำเร็จ
- 🚪 ระบบออกจากระบบ
- 📱 รองรับทั้ง iOS และ Android

## โครงสร้างโปรเจค

```
├── App.tsx                    # หน้าหลักของแอป
├── components/
│   ├── LoginScreen.tsx        # หน้าเข้าสู่ระบบ
│   └── HomeScreen.tsx         # หน้าหลังเข้าสู่ระบบ
├── contexts/
│   └── AuthContext.tsx        # Context สำหรับจัดการสถานะ authentication
├── services/
│   └── ApiService.ts          # Service สำหรับเรียก API
└── package.json
```

## การติดตั้งและรันโปรเจค

1. ติดตั้ง dependencies:
```bash
npm install
```

2. รันโปรเจค:
```bash
npm start
```

3. เลือกแพลตฟอร์มที่ต้องการทดสอบ:
   - กด `a` สำหรับ Android
   - กด `i` สำหรับ iOS
   - กด `w` สำหรับ Web

## Dependencies หลัก

- **React Native & Expo**: Framework หลัก
- **axios**: สำหรับเรียก API
- **@react-native-async-storage/async-storage**: สำหรับบันทึกข้อมูลในเครื่อง
- **@expo/vector-icons**: ไอคอนต่างๆ

## การใช้งาน

### 1. หน้าเข้าสู่ระบบ
- กรอกอีเมลและรหัสผ่าน
- ระบบจะตรวจสอบรูปแบบอีเมล
- รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร
- มีปุ่มแสดง/ซ่อนรหัสผ่าน

### 2. การเชื่อมต่อ API
- เรียก API ไปที่ `https://cis.kku.ac.th/api/auth/login`
- ส่งข้อมูล email และ password
- รับ API Key กลับมาเมื่อเข้าสู่ระบบสำเร็จ

### 3. การจัดการสถานะ
- บันทึก API Key และข้อมูลผู้ใช้ในเครื่อง
- ตรวจสอบสถานะเข้าสู่ระบบเมื่อเปิดแอป
- Auto-login หากมี session ที่ถูกต้อง

### 4. หน้า Home
- แสดงข้อมูลผู้ใช้
- แสดงสถานะการเชื่อมต่อ API
- เมนูการใช้งานต่างๆ
- ปุ่มออกจากระบบ

## โหมดทดสอบ

เนื่องจากอาจไม่สามารถเชื่อมต่อกับ CIS KKU ได้ในช่วงพัฒนา ระบบจึงมีโหมดทดสอบที่จะจำลองการเข้าสู่ระบบสำเร็จเมื่อไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้

## การตั้งค่า Environment Variables

### 1. ไฟล์ .env
แอปใช้ไฟล์ `.env` สำหรับการตั้งค่าต่างๆ:

```env
# KKU CIS API Configuration
API_BASE_URL=https://cis.kku.ac.th/api
API_LOGIN_ENDPOINT=/auth/signin
API_TIMEOUT=10000

# Default API Key for testing (Optional)
# DEFAULT_API_KEY=your_api_key_here

# App Configuration
APP_NAME=KKU CIS Login App
APP_VERSION=1.0.0

# Development Settings
DEBUG_MODE=true
ENABLE_MOCK_LOGIN=true
```

### 2. การตั้งค่าใน app.json
ค่าต่างๆ จะถูกกำหนดใน `app.json` ภายใต้ `expo.extra`:

```json
{
  "expo": {
    "extra": {
      "API_BASE_URL": "https://cis.kku.ac.th/api",
      "API_LOGIN_ENDPOINT": "/auth/signin",
      "API_TIMEOUT": "10000",
      "DEFAULT_API_KEY": "your_api_key_here"
    }
  }
}
```

### 3. การใช้งาน API Key

#### วิธีการได้รับ API Key จาก CIS KKU:
1. เข้าสู่ระบบเว็บไซต์ CIS KKU
2. ไปที่หน้าจัดการ API หรือ Developer Settings  
3. สร้าง API Key ใหม่หรือคัดลอก API Key ที่มีอยู่
4. นำ API Key มาใส่ในไฟล์ `.env`

#### วิธีที่ 1: กำหนด API Key ใน .env (จำเป็น)
```env
API_KEY=your_cis_api_key_from_website
```
**หมายเหตุ**: API Key นี้จะถูกส่งใน header `X-API-Key` ของทุก API request

#### วิธีที่ 2: API Key จากการ Login (สำรอง)
```env
DEFAULT_API_KEY=backup_api_key_here  # สำหรับทดสอบ
```

#### ความแตกต่างของ API Keys:
- **`API_KEY`**: ใช้สำหรับ authentication กับ CIS API (จำเป็น)
- **`DEFAULT_API_KEY`**: ใช้เป็น fallback หรือสำหรับการทดสอบ (เสริม)
- **Session API Key**: ได้จากการ login สำเร็จ (อัตโนมัติ)

### 4. โหมดการพัฒนา

#### Debug Mode
```env
DEBUG_MODE=true
```
- แสดง console.log สำหรับการ debug
- แสดงข้อมูล API requests/responses

#### Mock Login
```env
ENABLE_MOCK_LOGIN=true
```
- จำลองการ login เมื่อไม่สามารถเชื่อมต่อ API ได้
- ใช้สำหรับการพัฒนาเมื่อ CIS API ไม่พร้อมใช้งาน

## การจัดการ Error

- ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต
- จัดการ HTTP status codes ต่างๆ
- แสดงข้อความ error เป็นภาษาไทย
- Timeout สำหรับการเรียก API (10 วินาที)

## หมายเหตุสำหรับการพัฒนา

1. **API Endpoint**: กรุณาตรวจสอบ URL ของ CIS KKU API ที่ถูกต้อง
2. **HTTPS**: ต้องใช้ HTTPS เมื่อรันบน production
3. **Error Handling**: เพิ่มการจัดการ error cases ตามความต้องการ
4. **Security**: พิจารณาเพิ่มการเข้ารหัสข้อมูลที่สำคัญ

## การแก้ไขปัญหาที่อาจพบ

### 1. Cannot connect to API
- ตรวจสอบ URL ของ API
- ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต
- ตรวจสอบ CORS settings ของเซิร์ฟเวอร์

### 2. Module not found
```bash
npm install
npx expo install
```

### 3. Metro bundler issues
```bash
npx expo start --clear
```

## การพัฒนาต่อ

- เพิ่มฟังก์ชัน Todo List
- เพิ่มการ validation แบบ real-time
- เพิ่มการรองรับ biometric authentication
- เพิ่มการ sync ข้อมูลกับเซิร์ฟเวอร์