/* NOT DEPLOYED. Requires the Firebase Blaze plan + WhatsApp Cloud API (Meta business verification). Design sketch, never run against real services.
   Secrets (WA_TOKEN, WA_PHONE_ID, OTP_PEPPER) must be set with `firebase functions:secrets:set`, never committed. */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin"); const crypto = require("crypto"); admin.initializeApp();
const ADMIN_EMAIL = "bashirdentalclinic1426@gmail.com", ADMIN_WA = "923070745426", TTL_MS = 5 * 60e3, MAX_TRIES = 5, MAX_REQ_PER_H = 3;
const h = (otp) => crypto.createHash("sha256").update(otp + process.env.OTP_PEPPER).digest("hex");
exports.requestOtp = onCall({ secrets: ["WA_TOKEN", "WA_PHONE_ID", "OTP_PEPPER"] }, async () => {
  const ref = admin.firestore().doc("otp/admin"), s = (await ref.get()).data() || {}, now = Date.now(), recent = (s.reqs || []).filter((t) => now - t < 3600e3);
  if (recent.length >= MAX_REQ_PER_H) throw new HttpsError("resource-exhausted", "Too many requests");
  const otp = String(crypto.randomInt(0, 1e6)).padStart(6, "0"); await ref.set({ hash: h(otp), exp: now + TTL_MS, tries: 0, reqs: [...recent, now] });
  const r = await fetch(`https://graph.facebook.com/v20.0/${process.env.WA_PHONE_ID}/messages`, { method: "POST", headers: { Authorization: "Bearer " + process.env.WA_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: ADMIN_WA, type: "template", template: { name: "login_code", language: { code: "en" }, components: [{ type: "body", parameters: [{ type: "text", text: otp }] }] } }) });
  if (!r.ok) throw new HttpsError("internal", "Could not send"); return { sent: true };
});
exports.verifyOtp = onCall({ secrets: ["OTP_PEPPER"] }, async (req) => {
  const ref = admin.firestore().doc("otp/admin"), s = (await ref.get()).data(), now = Date.now(); if (!s || now > s.exp || s.tries >= MAX_TRIES) throw new HttpsError("permission-denied", "Code expired");
  await ref.update({ tries: s.tries + 1 }); const a = Buffer.from(h(String((req.data || {}).code || ""))), b = Buffer.from(s.hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpsError("permission-denied", "Wrong code"); await ref.delete();
  const u = await admin.auth().getUserByEmail(ADMIN_EMAIL); return { token: await admin.auth().createCustomToken(u.uid) };
});
