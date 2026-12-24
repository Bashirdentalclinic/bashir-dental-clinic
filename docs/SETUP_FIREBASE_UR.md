# اسٹاف لاگ اِن سیٹ اپ — مفت (Firebase Spark) · تقریباً 15 منٹ

**کوئی پیسہ نہیں لگتا۔** Blaze پلان، کریڈٹ کارڈ، واٹس ایپ بزنس API یا SMS کی ضرورت نہیں۔ ایڈمن آپ کا اپنا ایک Gmail (بہتر ہے ذاتی)۔ **رازداری:** یہ ریپوزٹری اور ویب سائٹ عوامی ہیں، اس لیے یہ ایڈریس کسی فائل میں نہیں لکھا جاتا۔ یہ صرف دو نجی جگہوں پر ہوتا ہے: (الف) Firebase کنسول میں Authentication کا یوزر، (ب) قواعد (rules) کا متن جو آپ کنسول میں پیسٹ کرتے ہیں (حصہ 5)۔ لاگ اِن صفحے پر آپ اسے خود ٹائپ کرتے ہیں۔

## 1. پراجیکٹ بنائیں
1. https://console.firebase.google.com کھولیں اور اسی Gmail سے سائن اِن کریں۔
2. **Add project** → نام: `bashir-dental-site` → Google Analytics **بند** کر دیں → Create۔
3. پلان **Spark (Free)** ہی رہنے دیں۔ کبھی "Upgrade" نہ دبائیں۔

## 2. ویب ایپ رجسٹر کریں
Project settings (⚙) → Your apps → **</> Web** → نام `website` → Register۔ جو `firebaseConfig` دکھے اس کی چار قدریں (`apiKey`, `authDomain`, `projectId`, `appId`) فائل **firebase-config.js** میں اسی جگہ پیسٹ کریں اور GitHub پر محفوظ کریں۔ (یہ قدریں راز نہیں ہوتیں۔ **پاس ورڈ یا service-account کی کبھی فائل میں نہ ڈالیں۔**)

## 3. لاگ اِن کے طریقے آن کریں
Build → **Authentication** → Get started → Sign-in method:
- **Email/Password** → Enable، اور نیچے **Email link (passwordless sign-in)** بھی Enable۔
- **Google** → Enable (support e-mail وہی Gmail)۔

Settings → **Authorized domains** میں `bashirdentalclinic.github.io` شامل کریں (عموماً پہلے سے ہوتا ہے)۔

## 4. ایڈمن اکاؤنٹ بنائیں
Authentication → **Users → Add user** → ایڈمن کا Gmail + مضبوط پاس ورڈ (کم از کم 12 حروف)۔
پھر لاگ اِن صفحے پر **Forgot → ریسیٹ لنک** منگوا کر Gmail سے پاس ورڈ بدل لیں — اس سے ای میل "verified" ہو جاتی ہے (قواعد verified ای میل مانگتے ہیں)۔ یا Google سے ایک بار سائن اِن کر لیں۔
> **نئی رجسٹریشن بند کریں:** Authentication → Settings → **User actions** → "Enable create (sign-up)" **بند** (اگر یہ آپشن نظر آئے)۔ ویسے بھی قواعد (rules) صرف اسی ایک ای میل کو لکھنے دیتے ہیں۔

## 5. Firestore بنائیں اور قواعد لگائیں
Build → **Firestore Database** → Create database → **Production mode** → قریب ترین لوکیشن (مثلاً `asia-south1`)۔
**Rules** ٹیب میں repo کی فائل `firestore.rules` کا پورا متن پیسٹ کریں، پھر اس میں `ADMIN_EMAIL_HERE` کی جگہ اپنا ایڈمن Gmail لکھیں (کوٹیشن مارکس رہنے دیں) → **Publish**۔ یہ تبدیل شدہ کاپی GitHub پر محفوظ نہ کریں۔ `firebase-config.js` میں `adminEmail: ""` خالی ہی رہنے دیں۔
(یہ قواعد: سب پڑھ سکتے ہیں، لکھ صرف verified Gmail۔)

## 6. API key کو محدود کریں (اہم)
https://console.cloud.google.com → اسی پراجیکٹ → APIs & Services → Credentials → "Browser key" → **Website restrictions** → `https://bashirdentalclinic.github.io/*` شامل کریں → Save۔

## 7. آزما کر دیکھیں
1. ویب سائٹ کے فوٹر میں **Staff login** → لوکیشن چیک (کلینک کے 100 میٹر کے اندر براہ راست؛ باہر ہو تو پہلے ای میل لنک) → پاس ورڈ۔
2. **Design / Notice / Estimator** میں کچھ بدلیں → **Publish → Save to website now**۔
3. ویب سائٹ ریفریش کریں — تبدیلی فوراً نظر آنی چاہیے۔

## حدود (ایمانداری سے)
- ویب ایڈمن **فون/پی سی ایپ** کی سیٹنگز نہیں بدلتا؛ یہ صرف ویب سائٹ کا مواد ہے۔
- لوکیشن چیک براؤزر کی لوکیشن پر ہے جو جعلی ہو سکتی ہے — اصل حفاظت Firebase اکاؤنٹ اور rules ہیں۔
- تصاویر Firestore میں رکھی جاتی ہیں (ہر ایک ≈ 500 KB تک) کیونکہ Storage کے لیے Blaze چاہیے۔
- واٹس ایپ OTP **ادائیگی والا** ہے (Blaze + Meta Business تصدیق) — اس لیے نہیں بنایا۔ ڈیزائن `docs/WHATSAPP_OTP_FUTURE.md` میں ہے۔

## مریضوں کی تصاویر
تفصیل `PATIENT_UPLOADS_EN.md` (نیچے اردو حصہ) میں ہے: 7 دن، TTL کمانڈیں، اور ویب سائٹ کے لیے الگ Firebase پروجیکٹ۔
