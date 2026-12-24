/* BASHIR DENTAL CLINIC — Firebase settings for the STAFF LOGIN and live website editing (free Spark plan).
   Leave apiKey empty and the website works exactly as before (settings.json + GitHub publishing); the staff-login pages then say "not set up yet".
   These values are NOT secrets (every website shows them). Safety comes from firestore.rules + the Firebase Authentication allow-list.
   Fill them from: Firebase console → Project settings → Your apps → Web app → "firebaseConfig".  Guide: docs/SETUP_FIREBASE_EN.md / SETUP_FIREBASE_UR.md
   NEVER put a service-account key, private key or password in this file. */
window.BDC_FIREBASE = {
  apiKey: "AIzaSyAQjA7QdYvl5qWNF-QhvFzSdvK2u02aGm4",            // e.g. "AIza…"   (restrict this key to your website address in Google Cloud → Credentials)
  authDomain: "bashir-dental-sit-e.firebaseapp.com",        // e.g. "bashir-dental-site.firebaseapp.com"
  projectId: "bashir-dental-sit-e",         // e.g. "bashir-dental-site"
  appId: "1:836984542161:web:d33f9b6632dd2f6aaa46f0",
  adminEmail: "",   // leave EMPTY: this file is public. The admin types the Gmail on the login page; the real enforcement is firestore.rules (kept private).
  // The clinic's own WhatsApp number for the manual recovery request (international, digits only):
  recoveryWhatsApp: "923070745426"
};
