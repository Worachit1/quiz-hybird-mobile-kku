# การใช้งาน API Key กับ CIS KKU

## 📋 ขั้นตอนการตั้งค่า API Key

### 1. รับ API Key จาก CIS KKU
1. เข้าสู่ระบบ https://cis.kku.ac.th/
2. ไปที่หน้า **API Management** หรือ **Developer Tools**
3. คลิก **Create New API Key** หรือ **Generate API Key**
4. คัดลอก API Key ที่ได้รับ

### 2. ตั้งค่าใน App
1. เปิดไฟล์ `.env` 
2. แทนที่ `your_cis_api_key_here` ด้วย API Key ที่ได้รับ:
```env
API_KEY=abc123def456ghi789jkl012
```

### 3. ตั้งค่าใน app.json (สำหรับ Production)
```json
{
  "expo": {
    "extra": {
      "API_KEY": "your_actual_api_key_here"
    }
  }
}
```

## 🔐 วิธีการส่ง API Key

### แบบที่ 1: X-API-Key Header (ปัจจุบัน)
```javascript
headers: {
  'X-API-Key': 'your_api_key_here',
  'Content-Type': 'application/json'
}
```

### แบบที่ 2: Authorization Bearer (สำรอง)
หากต้องการเปลี่ยนเป็น Bearer token ให้แก้ไขใน `LoginScreen.tsx`:
```javascript
headers: {
  'Authorization': `Bearer ${config.apiKey}`,
  'Content-Type': 'application/json'
}
```

## 🔄 ลำดับการใช้ API Keys

1. **Environment API Key** (`API_KEY`): ใช้สำหรับ authentication พื้นฐาน
2. **Session API Key**: ได้จากการ login สำเร็จ (priority สูงกว่า)
3. **Default API Key**: ใช้เป็น fallback หรือสำหรับ mock

## ⚠️ ข้อควรระวัง

### ความปลอดภัย:
- ไม่ควร commit API Key ขึ้น Git repository
- ใช้ environment variables สำหรับแต่ละ environment
- เปลี่ยน API Key เป็นระยะเพื่อความปลอดภัย

### การจัดการ Error:
- ตรวจสอบ API Key ที่ถูกต้อง
- จัดการกรณี API Key หมดอายุ (401 Unauthorized)
- แสดงข้อความ error ที่เหมาะสม

## 🧪 การทดสอบ

### การทดสอบด้วย Valid API Key:
```env
API_KEY=real_api_key_from_cis
DEBUG_MODE=true
ENABLE_MOCK_LOGIN=false
```

### การทดสอบแบบ Mock:
```env
ENABLE_MOCK_LOGIN=true
DEBUG_MODE=true
```

## 🔧 การแก้ไขปัญหา

### ปัญหา: "Unauthorized" (401)
- ตรวจสอบ API Key ถูกต้อง
- ตรวจสอบ format ของ header
- ตรวจสอบ API Key ยังไม่หมดอายุ

### ปัญหา: "Forbidden" (403)
- ตรวจสอบสิทธิ์การเข้าถึง API
- ติดต่อ CIS Admin เพื่อขอสิทธิ์

### ปัญหา: การเชื่อมต่อ
- ตรวจสอบ internet connection
- ตรวจสอบ API endpoint URL
- ใช้ mock mode สำหรับการพัฒนา

## 📝 ตัวอย่างการใช้งาน

### การเรียก API ด้วย Axios:
```javascript
const response = await axios.post('/api/endpoint', data, {
  headers: {
    'X-API-Key': config.apiKey,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});
```

### การตรวจสอบ API Key:
```javascript
if (!config.apiKey) {
  console.warn('API Key is not configured');
  // จัดการกรณีไม่มี API Key
}
```