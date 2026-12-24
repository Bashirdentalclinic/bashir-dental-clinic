/* Firestore rules tests against the local emulator.   cd tests && npm run rules */
const { test, before, after, beforeEach } = require("node:test");
const fs = require("fs"), path = require("path");
const T = require("@firebase/rules-unit-testing");
const { doc, setDoc, getDoc, getDocs, collection, deleteDoc } = require("firebase/firestore");
const ADMIN = "bashirdentalclinic1426@gmail.com";
let env;
before(async () => { env = await T.initializeTestEnvironment({ projectId: "demo-bdc", firestore: { rules: fs.readFileSync(path.join(__dirname, "../firestore.rules"), "utf8"), host: "127.0.0.1", port: 8080 } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); await env.withSecurityRulesDisabled(async (c) => { const d = c.firestore(); await setDoc(doc(d, "siteContent", "main"), { json: "{}", updatedAt: 1 }); await setDoc(doc(d, "siteImages", "a"), { path: "images/team/a.webp", dataUrl: "data:image/webp;base64,AA", updatedAt: 1 }); }); });
const anon = () => env.unauthenticatedContext().firestore();
const admin = () => env.authenticatedContext("adm1", { email: ADMIN, email_verified: true }).firestore();
const other = () => env.authenticatedContext("u2", { email: "someone@gmail.com", email_verified: true }).firestore();
const unverified = () => env.authenticatedContext("u3", { email: ADMIN, email_verified: false }).firestore();
const content = { json: JSON.stringify({ theme: { preset: "x" } }), updatedAt: Date.now(), by: ADMIN };

test("anyone can read the public content and pictures", async () => { await T.assertSucceeds(getDoc(doc(anon(), "siteContent", "main"))); await T.assertSucceeds(getDocs(collection(anon(), "siteImages"))); });
test("anyone can NOT write or delete content/pictures", async () => {
  await T.assertFails(setDoc(doc(anon(), "siteContent", "main"), content)); await T.assertFails(deleteDoc(doc(anon(), "siteContent", "main")));
  await T.assertFails(setDoc(doc(anon(), "siteImages", "b"), { path: "images/x.webp", dataUrl: "data:,", updatedAt: 1 }));
});
test("a signed-in stranger (any other Google/e-mail account) can NOT write", async () => {
  await T.assertFails(setDoc(doc(other(), "siteContent", "main"), content)); await T.assertFails(setDoc(doc(other(), "siteImages", "b"), { path: "images/x.webp", dataUrl: "data:,", updatedAt: 1 }));
});
test("the clinic address WITHOUT a verified e-mail can NOT write", async () => { await T.assertFails(setDoc(doc(unverified(), "siteContent", "main"), content)); });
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
