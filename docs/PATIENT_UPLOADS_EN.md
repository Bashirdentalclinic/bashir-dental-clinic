# Patient photo / document uploads — owner guide (English)

(Urdu version below.)

## What it does
Patients can add up to 5 photos / X-ray images / small PDFs on the **Estimate** page and on the **Contact** page ("Share your case"). Only you (signed in as the admin Gmail on `admin.html` → **Patient uploads**) can see them. They are **deleted automatically after 7 days** (you can set 1–7 days in that tab).

If Firebase is not set up, or the patient's internet fails, the page still offers **"Send photos on WhatsApp instead"**.

## Free plan only (no Storage)
Firebase Storage needs a paid plan, so files are shrunk on the patient's phone (photos ≈ 200 KB, PDF ≤ 600 KB) and saved as small documents in **Firestore** (free Spark plan). Free quota: **1 GiB stored, 20,000 writes/day, 50,000 reads/day, 20,000 deletes/day**. One case with 3 photos ≈ 0.7 MB, so 1 GiB ≈ 1,500 cases — plenty for 7-day retention.

## IMPORTANT: use a SEPARATE Firebase project for the website
Create a second free Firebase project just for the website (see `SETUP_FIREBASE_EN.md`). Do **not** use the clinic app's sync project: quotas are shared per project, so heavy uploads could slow or block the app's sync, and the app's security rules must never be loosened. If you insist on one project, the website data lives in its own collections (`caseUploads`, `siteContent`, `siteImages`) with its own rules, but the quota is still shared.

## Setup steps
1. Publish `firestore.rules` (Firebase console → Firestore → Rules; first replace `ADMIN_EMAIL_HERE` with the admin Gmail — see SETUP_FIREBASE_EN.md) — it already contains the `caseUploads` rules. Publish `firestore.indexes.json` too (or `firebase deploy --only firestore`).
2. **Automatic deletion (TTL policy)** — run once per project (needs the Google Cloud CLI, signed in as the project owner):
```bash
gcloud firestore fields ttls update expireAt --collection-group=caseUploads --enable-ttl --project=YOUR_PROJECT_ID
```
```bash
gcloud firestore fields ttls update expireAt --collection-group=files --enable-ttl --project=YOUR_PROJECT_ID
```
   Both are needed: TTL does not delete sub-collections by itself.
   *Honest notes:* Google deletes expired documents "typically within 24 hours" after the time, not at the exact second. TTL deletes count towards the delete quota. **I could not confirm from the documentation that TTL policies are available on the free Spark plan — please check in the console (Firestore → Time-to-live). If it is not available, nothing breaks:** the Patient uploads tab deletes every expired case each time you open it, and there is an "Emergency: delete older than N days" button. Just open the tab at least once a week.
3. Check the website's `firebase-config.js` points to the website project.
4. In **Patient uploads** you can switch uploads off, change retention (1–7 days) and see the storage meter (warnings at 50 / 80 / 95 % of 1 GiB; it counts only uploads).

## Using the tab
List of cases with a count badge, "Deletes in N days / hours" (red under 24 h), thumbnails, full-size viewer with zoom, download one file, download a case as ZIP, **Download everything (ZIP)**, mark reviewed, internal note, "Saved to patient file" tick, delete. **Download what you need before it expires.**

## Privacy and safety
- Health data: patients tick a consent box that explains what is stored, who sees it, and how to delete. The page says it is not medical advice and not for emergencies.
- Rules allow the public to **create only** (strict fields, sizes, types, expiry ≤ 7 days). The public cannot read, list, change or delete anything. Only the verified admin Gmail can.
- Spam protection: hidden honeypot field, 3 cases per browser per day, size limits. Firebase App Check can be added later for stronger protection (free; needs reCAPTCHA setup).
- Never put patient data on public pages or in the GitHub repository. Download files to a secure device and delete them from your phone/PC when no longer needed.
- Not tested with real Firebase: only against the rules emulator and a fake backend.

---

# مریضوں کی تصاویر / دستاویزات — مالک کے لیے رہنما (اردو)

**یہ کیا کرتا ہے:** مریض Estimate اور Contact صفحے پر زیادہ سے زیادہ 5 تصاویر / ایکسرے / چھوٹی PDF بھیج سکتا ہے۔ انہیں صرف آپ (کلینک جی میل سے `admin.html` ← **Patient uploads**) دیکھ سکتے ہیں۔ **7 دن بعد خود بخود ڈیلیٹ** ہو جاتی ہیں (ٹیب میں 1–7 دن مقرر کر سکتے ہیں)۔ فائر بیس نہ ہو تو "واٹس ایپ پر بھیجیں" کا بٹن موجود رہتا ہے۔

**مفت پلان:** Storage بند ہے (پیسے لگتے ہیں)، اس لیے تصاویر فون پر چھوٹی (تقریباً 200 KB) ہو کر Firestore میں رکھی جاتی ہیں۔ مفت حد: 1 GiB اسٹور، روزانہ 20,000 رائٹ۔ 7 دن کے لیے یہ کافی ہے۔

**بہت ضروری:** ویب سائٹ کے لیے **الگ نیا Firebase پروجیکٹ** بنائیں، کلینک ایپ والا نہیں۔ ورنہ کوٹہ مشترک ہو گا اور ایپ کا سنک متاثر ہو سکتا ہے۔

**سیٹ اپ:** (1) `firestore.rules` اور `firestore.indexes.json` پبلش کریں۔ (2) خودکار ڈیلیٹ کے لیے اوپر دی دونوں `gcloud` کمانڈیں ایک بار چلائیں (`caseUploads` اور `files` دونوں)۔ گوگل عموماً 24 گھنٹے کے اندر ڈیلیٹ کرتا ہے، عین وقت پر نہیں۔ **میں دستاویزات سے یہ تصدیق نہیں کر سکا کہ TTL مفت Spark پلان میں چلتا ہے** — کنسول میں Firestore ← Time-to-live دیکھیں۔ نہ چلے تو کچھ خراب نہیں ہوتا: ٹیب کھولتے ہی ختم شدہ کیس ڈیلیٹ ہو جاتے ہیں، اور "Delete older" بٹن بھی ہے۔ ہفتے میں ایک بار ٹیب ضرور کھولیں۔ (3) `firebase-config.js` ویب سائٹ والے پروجیکٹ کا ہو۔

**ٹیب میں:** کیسز کی فہرست، ڈیلیٹ ہونے میں باقی وقت، تصویر بڑی کر کے دیکھنا، ڈاؤن لوڈ (ایک فائل / کیس ZIP / سب کچھ ZIP)، Reviewed، نوٹ، "Saved to patient file" نشان، ڈیلیٹ، اسٹوریج میٹر (50/80/95٪ پر وارننگ)۔ **ایکسپائری سے پہلے ضروری فائلیں ڈاؤن لوڈ کر لیں۔**

**حفاظت:** عام لوگ صرف بھیج سکتے ہیں، پڑھ/بدل/ڈیلیٹ نہیں۔ مریض اجازت کا خانہ ٹک کرتا ہے۔ مریض کا ڈیٹا کبھی عوامی صفحے یا GitHub پر نہ رکھیں۔ حقیقی Firebase پر ٹیسٹ نہیں ہوا؛ صرف ایمولیٹر اور نقلی بیک اینڈ پر۔
