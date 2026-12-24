# Staff login setup — free Firebase Spark plan (~15 min)

No paid service is used (no Blaze, no WhatsApp Business API, no SMS). The admin is **one Gmail address of your choice (ideally your personal one)**. **Privacy rule:** this repository and website are PUBLIC, so that address is never written into any file in them. It lives only in two private places: (a) the Firebase console → Authentication user, and (b) the rules text you paste into the Firebase console (step 5). On the login page you simply type it.

1. **Project:** console.firebase.google.com → Add project `bashir-dental-site` → Analytics off → stay on **Spark**.
2. **Web app:** Project settings → Your apps → Web → register → copy `apiKey, authDomain, projectId, appId` into `firebase-config.js` (public values, not secrets; never paste a service-account key).
3. **Authentication → Sign-in method:** enable Email/Password (+ *Email link*), and Google. Authorized domains must include `bashirdentalclinic.github.io`.
4. **Users → Add user** with the admin Gmail and a strong password. Then use *Forgot → reset link* once (or sign in with Google once) so the address becomes **verified** — `firestore.rules` require `email_verified`. Turn off self sign-up if the console offers it.
5. **Firestore:** create database (production mode). Open `firestore.rules`, copy the whole text into the console Rules editor, and **replace `ADMIN_EMAIL_HERE` with the admin Gmail** (keep the quotes), then Publish. Do not commit that edited copy to GitHub. (`firebase-config.js` keeps `adminEmail: ""` — leave it empty; the login page asks for the address.)
6. **Google Cloud → Credentials:** restrict the browser key to `https://bashirdentalclinic.github.io/*`.
7. Test: footer → *Staff login* → Design/Notice/Estimator → *Publish → Save to website now* → reload the site.

Optional backup admin: add a second Gmail to `adminEmails()` in the rules text in the console and Publish (off by default). The real enforcement is the Firebase rules; the login-page address check is only a convenience.
Limits: web admin does not change the phone/PC app settings; the location check is a convenience (browser location can be faked); pictures are stored in Firestore (≈500 KB each) because Storage needs Blaze.
Cancelled by the owner: online slot booking (booking stays WhatsApp-only) and the Google Calendar idea.

## Patient uploads
See `PATIENT_UPLOADS_EN.md` (retention 7 days, TTL commands, separate Firebase project recommended).
