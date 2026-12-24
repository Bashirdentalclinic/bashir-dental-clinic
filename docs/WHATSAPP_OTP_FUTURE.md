# WhatsApp OTP login — design only (NOT built, NOT deployed, NOT free)

The owner asked for an OTP sent on WhatsApp as a recovery option. This **cannot** be done on the free plan:
- it needs a server (Firebase **Cloud Functions → Blaze plan**, card required), and
- the WhatsApp **Cloud API** with a Meta-verified business, an approved *authentication* message template and per-message fees.

Because the owner chose "no paid services", the site offers a **manual** "Ask on WhatsApp" button instead (it only pre-fills a normal chat message; no code is sent).

If it is ever wanted: `functions/index.js` holds a ready-to-review (undeployed) sketch — OTP stored as a salted hash, 5-minute expiry, 5 attempts, 3 requests/hour, sends only to the admin's registered WhatsApp number, returns a custom Firebase token only for the admin e-mail. It has **never been run against WhatsApp or Firebase**.
