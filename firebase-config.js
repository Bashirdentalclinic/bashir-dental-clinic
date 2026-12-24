/* BASHIR DENTAL CLINIC — Firebase settings for the STAFF LOGIN and live website editing (free Spark plan).
   Leave apiKey empty and the website works exactly as before (settings.json + GitHub publishing); the staff-login pages then say "not set up yet".
   These values are NOT secrets (every website shows them). Safety comes from firestore.rules + the Firebase Authentication allow-list.
   Fill them from: Firebase console → Project settings → Your apps → Web app → "firebaseConfig".  Guide: docs/SETUP_FIREBASE_EN.md / SETUP_FIREBASE_UR.md
   NEVER put a service-account key, private key or password in this file. */
window.BDC_FIREBASE = {
  apiKey: "",            // e.g. "AIza…"   (restrict this key to your website address in Google Cloud → Credentials)
  authDomain: "",        // e.g. "bashir-dental-site.firebaseapp.com"
  projectId: "",         // e.g. "bashir-dental-site"
  appId: "",
  adminEmail: "bashirdentalclinic1426@gmail.com",   // the ONLY account allowed to sign in (also enforced in firestore.rules)
  // The clinic's own WhatsApp number for the manual recovery request (international, digits only):
  recoveryWhatsApp: "923070745426"
};
