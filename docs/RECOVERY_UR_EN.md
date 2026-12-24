# پاس ورڈ بھول جائیں تو / If the password is forgotten (all free)

| # | طریقہ / Method | کیسے / How | شرط / Needs |
|---|---|---|---|
| 1 | **ای میل ری سیٹ لنک** / reset link | لاگ اِن → *Forgot?* → "E-mail me a password-reset link" → Gmail (Inbox/Spam) میں لنک → نیا پاس ورڈ | Gmail تک رسائی |
| 2 | **Google سے سائن اِن** | *Google* ٹیب → وہی کلینک Gmail (دوسرا اکاؤنٹ رد ہو جاتا ہے) | Gmail کا پاس ورڈ/فون |
| 3 | **ای میل لنک (بغیر پاس ورڈ)** | *E-mail link* → لنک بھیجیں → اسی ڈیوائس پر کھولیں | Gmail تک رسائی |
| 4 | **واٹس ایپ پر مدد (دستی)** | *Forgot?* → "Ask for help on WhatsApp" → کلینک نمبر 0307-0745426 پر تیار پیغام بھیجیں؛ مالک خود مدد کرتا ہے | **یہ OTP نہیں** — ہاتھ سے ہوتا ہے، خودکار نہیں |
| 5 | **Firebase کنسول** | پراجیکٹ کا مالک Authentication → Users → ⋮ → Reset password / نیا پاس ورڈ | Firebase پراجیکٹ کا مالک اکاؤنٹ |
| 6 | **بیک اپ ایڈمن (اختیاری)** | دوسرا Gmail Firebase کنسول میں rules کے متن کی `adminEmails()` میں شامل کریں؛ یہ ڈیفالٹ میں **بند** ہے | rules دوبارہ publish |

**بہترین ترتیب:** 1 → 2 → 3 → 4 → 5۔
**آف لائن ریکوری کوڈز** جان بوجھ کر نہیں بنائے: بغیر سرور کے براہِ راست براؤزر میں انہیں محفوظ طریقے سے جانچا نہیں جا سکتا، اس لیے وہ جھوٹی حفاظت ہوتی۔ اس کی جگہ 5 اور 6 رکھے ہیں۔
**Best order:** 1 → 2 → 3 → 4 → 5. *Offline recovery codes* were deliberately not built — without a server they cannot be verified securely in a browser, so they would only look safe.
