/* Firestore rules tests against the local emulator.   cd tests && npm run rules */
const { test, before, after, beforeEach } = require("node:test");
const fs = require("fs"), path = require("path");
const T = require("@firebase/rules-unit-testing");
const { doc, setDoc, getDoc, getDocs, collection, deleteDoc, writeBatch, updateDoc, serverTimestamp, Timestamp, collectionGroup, query, where } = require("firebase/firestore");
const ADMIN = "test-admin@example.test";
let env;
before(async () => { env = await T.initializeTestEnvironment({ projectId: "demo-bdc", firestore: { rules: fs.readFileSync(path.join(__dirname, "../firestore.rules"), "utf8").split("ADMIN_EMAIL_HERE").join(ADMIN), host: "127.0.0.1", port: 8080 } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); await env.withSecurityRulesDisabled(async (c) => { const d = c.firestore(); await setDoc(doc(d, "siteContent", "main"), { json: "{}", updatedAt: 1 }); await setDoc(doc(d, "siteImages", "a"), { path: "images/team/a.webp", dataUrl: "data:image/webp;base64,AA", updatedAt: 1 }); }); });
const anon = () => env.unauthenticatedContext().firestore();
const admin = () => env.authenticatedContext("adm1", { email: ADMIN, email_verified: false, firebase: { sign_in_provider: "password" } }).firestore();
const other = () => env.authenticatedContext("u2", { email: "someone@gmail.com", email_verified: true, firebase: { sign_in_provider: "google.com" } }).firestore();
const unverified = () => env.authenticatedContext("u3", { email: ADMIN, email_verified: true, firebase: { sign_in_provider: "facebook.com" } }).firestore();
const content = { json: JSON.stringify({ theme: { preset: "x" } }), updatedAt: Date.now(), by: ADMIN };

test("anyone can read the public content and pictures", async () => { await T.assertSucceeds(getDoc(doc(anon(), "siteContent", "main"))); await T.assertSucceeds(getDocs(collection(anon(), "siteImages"))); });
test("anyone can NOT write or delete content/pictures", async () => {
  await T.assertFails(setDoc(doc(anon(), "siteContent", "main"), content)); await T.assertFails(deleteDoc(doc(anon(), "siteContent", "main")));
  await T.assertFails(setDoc(doc(anon(), "siteImages", "b"), { path: "images/x.webp", dataUrl: "data:,", updatedAt: 1 }));
});
test("a signed-in stranger (any other Google/e-mail account) can NOT write", async () => {
  await T.assertFails(setDoc(doc(other(), "siteContent", "main"), content)); await T.assertFails(setDoc(doc(other(), "siteImages", "b"), { path: "images/x.webp", dataUrl: "data:,", updatedAt: 1 }));
});
test("the clinic address through any OTHER sign-in method can NOT write", async () => { await T.assertFails(setDoc(doc(unverified(), "siteContent", "main"), content)); });
test("the verified clinic account can write and delete", async () => {
  await T.assertSucceeds(setDoc(doc(admin(), "siteContent", "main"), content));
  await T.assertSucceeds(setDoc(doc(admin(), "siteImages", "b"), { path: "images/team/b.webp", dataUrl: "data:image/webp;base64,AAAA", updatedAt: Date.now() }));
  await T.assertSucceeds(deleteDoc(doc(admin(), "siteImages", "b")));
});
test("admin writes are validated: extra fields, huge content, bad picture path are refused", async () => {
  await T.assertFails(setDoc(doc(admin(), "siteContent", "main"), Object.assign({ evil: 1 }, content)));
  await T.assertFails(setDoc(doc(admin(), "siteContent", "main"), { json: "x".repeat(950000), updatedAt: 1 }));
  await T.assertFails(setDoc(doc(admin(), "siteImages", "c"), { path: "../etc/passwd", dataUrl: "data:,", updatedAt: 1 }));
});
test("every other collection is closed, even for the admin (no patient data lives here)", async () => {
  await T.assertFails(setDoc(doc(admin(), "patients", "p1"), { name: "x" })); await T.assertFails(getDoc(doc(anon(), "bookingRequests", "x"))); await T.assertFails(getDocs(collection(admin(), "patients")));
});

/* ---- patient case uploads ---- */
const days = (n) => Timestamp.fromMillis(Date.now() + n * 864e5);
const caseData = (o) => Object.assign({ code: "BDC-2026-ABC234", createdAt: serverTimestamp(), expireAt: days(7 - 0.02), consent: true, nFiles: 1, bytes: 1000, reviewed: false, note: "", savedToFile: false, name: "Ali", problem: "pain" }, o || {});
const fileData = (o) => Object.assign({ name: "a.jpg", type: "image/jpeg", size: 1000, data: "QUJD", idx: 0, createdAt: serverTimestamp(), expireAt: days(7 - 0.02) }, o || {});
async function submit(d, cdata, fdata, code) { code = code || "BDC-2026-ABC234"; const b = writeBatch(d); b.set(doc(d, "caseUploads", code), cdata); (fdata || [fileData()]).forEach((f, i) => b.set(doc(d, "caseUploads", code, "files", "f" + i), f)); return b.commit(); }
test("uploads: the public CAN create a valid case with its file(s) in one batch", async () => { const d = anon(); const e = days(7 - 0.02); await T.assertSucceeds(submit(d, caseData({ expireAt: e }), [fileData({ expireAt: e })])); });
test("uploads: the public can NOT read, list, update or delete any case or file", async () => {
  const e = days(7 - 0.02); await T.assertSucceeds(submit(anon(), caseData({ expireAt: e }), [fileData({ expireAt: e })]));
  const d = anon(); await T.assertFails(getDoc(doc(d, "caseUploads", "BDC-2026-ABC234"))); await T.assertFails(getDocs(collection(d, "caseUploads"))); await T.assertFails(getDocs(collection(d, "caseUploads", "BDC-2026-ABC234", "files")));
  await T.assertFails(getDocs(query(collectionGroup(d, "files"), where("expireAt", "<", days(30))))); await T.assertFails(updateDoc(doc(d, "caseUploads", "BDC-2026-ABC234"), { reviewed: true })); await T.assertFails(deleteDoc(doc(d, "caseUploads", "BDC-2026-ABC234")));
  await T.assertFails(getDocs(collection(other(), "caseUploads"))); await T.assertFails(getDocs(collection(unverified(), "caseUploads")));
});
test("uploads: only the verified clinic account can list, read files, mark reviewed, annotate and delete", async () => {
  const e = days(7 - 0.02); await T.assertSucceeds(submit(anon(), caseData({ expireAt: e }), [fileData({ expireAt: e })])); const a = admin();
  await T.assertSucceeds(getDocs(collection(a, "caseUploads"))); await T.assertSucceeds(getDocs(collection(a, "caseUploads", "BDC-2026-ABC234", "files"))); await T.assertSucceeds(getDocs(query(collectionGroup(a, "files"), where("expireAt", "<", days(30)))));
  await T.assertSucceeds(updateDoc(doc(a, "caseUploads", "BDC-2026-ABC234"), { reviewed: true, note: "checked", savedToFile: true })); await T.assertFails(updateDoc(doc(a, "caseUploads", "BDC-2026-ABC234"), { name: "hacked" }));
  await T.assertSucceeds(deleteDoc(doc(a, "caseUploads", "BDC-2026-ABC234", "files", "f0"))); await T.assertSucceeds(deleteDoc(doc(a, "caseUploads", "BDC-2026-ABC234")));
});
test("uploads: retention must be 1–7 days (longer or shorter is refused)", async () => {
  for (const [n, ok] of [[8, false], [30, false], [0.1, false], [1.01, true], [3, true]]) { const e = days(n), c = caseData({ expireAt: e, code: "BDC-2026-ABC23" + (ok ? "4" : "5") }); const code = c.code; const p = submit(anon(), c, [fileData({ expireAt: e })], code); await (ok ? T.assertSucceeds(p) : T.assertFails(p)); await env.clearFirestore(); }
});
test("uploads: bad schema, size, type, count, consent and tampered fields are refused", async () => {
  const e = days(7 - 0.02), f = () => [fileData({ expireAt: e })]; const bad = [
    ["no consent", caseData({ expireAt: e, consent: false }), f()], ["extra field", caseData({ expireAt: e, isAdmin: true }), f()], ["reviewed true", caseData({ expireAt: e, reviewed: true }), f()], ["6 files claimed", caseData({ expireAt: e, nFiles: 6 }), f()],
    ["huge name", caseData({ expireAt: e, name: "x".repeat(200) }), f()], ["bad code", caseData({ expireAt: e, code: "HACK" }), f(), "HACK"], ["client timestamp", caseData({ expireAt: e, createdAt: Timestamp.fromMillis(1) }), f()],
    ["exe file", caseData({ expireAt: e }), [fileData({ expireAt: e, type: "application/x-msdownload" })]], ["oversize data", caseData({ expireAt: e }), [fileData({ expireAt: e, data: "A".repeat(870000) })]], ["extra file field", caseData({ expireAt: e }), [fileData({ expireAt: e, evil: 1 })]],
    ["file longer expiry", caseData({ expireAt: e }), [fileData({ expireAt: days(7.5) })]], ["note prefilled", caseData({ expireAt: e, note: "x" }), f()]];
  for (const [n, c, fl, code] of bad) { await T.assertFails(submit(anon(), c, fl, code || c.code)); await env.clearFirestore(); }
});
test("uploads: files can NOT be added to an existing case later (only in the creating batch)", async () => {
  const e = days(7 - 0.02); await T.assertSucceeds(submit(anon(), caseData({ expireAt: e }), [fileData({ expireAt: e })])); const d2 = anon(); const b = writeBatch(d2); b.set(doc(d2, "caseUploads", "BDC-2026-ABC234", "files", "late"), fileData({ expireAt: e })); await T.assertFails(b.commit());
});
test("uploads: the same code cannot be created twice (no overwrite of someone else's case)", async () => { const e = days(7 - 0.02); await T.assertSucceeds(submit(anon(), caseData({ expireAt: e }), [fileData({ expireAt: e })])); await T.assertFails(submit(anon(), caseData({ expireAt: e, name: "other" }), [fileData({ expireAt: e })])); });
test("admin can save a picture under uploads/ (team photos) but not under other folders", async () => { await T.assertSucceeds(setDoc(doc(admin(), "siteImages", "t1"), { path: "uploads/team/d1-abc.webp", dataUrl: "data:image/webp;base64,AAAA", updatedAt: 1 })); await T.assertFails(setDoc(doc(admin(), "siteImages", "t2"), { path: "secret/x.webp", dataUrl: "data:,", updatedAt: 1 })); await T.assertFails(setDoc(doc(anon(), "siteImages", "t3"), { path: "uploads/team/z.webp", dataUrl: "data:,", updatedAt: 1 })); });
