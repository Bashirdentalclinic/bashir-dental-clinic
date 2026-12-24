# Staff login setup — free Firebase Spark plan (~15 min)

No paid service is used (no Blaze, no WhatsApp Business API, no SMS). Admin account: `bashirdentalclinic1426@gmail.com`.

1. **Project:** console.firebase.google.com → Add project `bashir-dental-site` → Analytics off → stay on **Spark**.
2. **Web app:** Project settings → Your apps → Web → register → copy `apiKey, authDomain, projectId, appId` into `firebase-config.js` (public values, not secrets; never paste a service-account key).
3. **Authentication → Sign-in method:** enable Email/Password (+ *Email link*), and Google. Authorized domains must include `bashirdentalclinic.github.io`.
4. **Users → Add user** with the clinic Gmail and a strong password. Then use *Forgot → reset link* once (or sign in with Google once) so the address becomes **verified** — `firestore.rules` require `email_verified`. Turn off self sign-up if the console offers it.
5. **Firestore:** create database (production mode), paste `firestore.rules` into Rules, Publish.
6. **Google Cloud → Credentials:** restrict the browser key to `https://bashirdentalclinic.github.io/*`.
7. Test: footer → *Staff login* → Design/Notice/Estimator → *Publish → Save to website now* → reload the site.

Optional backup admin: add a second Gmail to `adminEmails()` in `firestore.rules` and republish rules (off by default).
Limits: web admin does not change the phone/PC app settings; the location check is a convenience (browser location can be faked); pictures are stored in Firestore (≈500 KB each) because Storage needs Blaze.
Cancelled by the owner: online slot booking (booking stays WhatsApp-only) and the Google Calendar idea.

## Patient uploads
See `PATIENT_UPLOADS_EN.md` (retention 7 days, TTL commands, separate Firebase project recommended).
