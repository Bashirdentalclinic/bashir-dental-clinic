/* Test double for Firebase Auth + Firestore REST (public read, admin-only write). NOT used in production. Run: node tests/fake-backend.js [port] */
const http = require("http");
const ADMIN = "test-admin@example.test", PASS = "Correct-Horse-1";
function make() {
  const st = { cases: {}, files: {}, content: null, images: {}, links: [], resets: [], googleAs: ADMIN, signinFails: 0, tooMany: false, log: [] };
  const srv = http.createServer((req, res) => {
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type,X-Auth", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
    const send = (c, o) => { res.writeHead(c, Object.assign({ "Content-Type": "application/json" }, cors)); res.end(JSON.stringify(o)); };
    if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
    let b = ""; req.on("data", d => b += d); req.on("end", () => {
      let j = {}; try { j = b ? JSON.parse(b) : {}; } catch (e) {}
      const u = req.url.split("?")[0];
      st.log.push(req.method + " " + u);
      if (u === "/__state") return send(200, st);
      if (u === "/__set") { Object.assign(st, j); return send(200, {}); }
      if (u === "/v1/projects/test/databases/(default)/documents:commit") {   // public create-only upload (mirrors firestore.rules caseOk/fileOk)
        const w = j.writes || [], bad = (m) => send(403, { error: { message: "rules: " + m } }), val = (f) => f.stringValue !== undefined ? f.stringValue : f.integerValue !== undefined ? +f.integerValue : f.booleanValue !== undefined ? f.booleanValue : f.timestampValue !== undefined ? Date.parse(f.timestampValue) : undefined;
        if (!w.length || w.length > 6) return bad("count"); const p = w[0].update, fs_ = p.fields, m = /caseUploads\/(BDC-\d{4}-[A-HJ-NP-Z2-9]{6})$/.exec(p.name); if (!m) return bad("code"); const code = m[1]; if (st.cases[code]) return send(409, { error: { message: "exists" } });
        const c = {}; for (const k of Object.keys(fs_)) c[k] = val(fs_[k]); const ok = ["code", "createdAt", "expireAt", "name", "phone", "age", "problem", "estimate", "consent", "nFiles", "bytes", "reviewed", "note", "savedToFile", "lang"]; if (Object.keys(c).some(k => !ok.includes(k))) return bad("field");
        const now = Date.now(); if (!(c.expireAt >= now + 23 * 36e5 && c.expireAt <= now + 7 * 864e5)) return bad("expiry"); if (c.consent !== true || c.reviewed !== false || c.savedToFile !== false || c.note !== "" || c.code !== code) return bad("flags"); if (!(c.nFiles >= 1 && c.nFiles <= 5) || w.length - 1 !== c.nFiles) return bad("nFiles");
        if ((c.name || "").length > 80 || (c.problem || "").length > 1000 || (c.estimate || "").length > 4000) return bad("size"); const files = [];
        for (const x of w.slice(1)) { const f = {}; for (const k of Object.keys(x.update.fields)) f[k] = val(x.update.fields[k]); if (!["image/jpeg", "image/webp", "image/png", "application/pdf"].includes(f.type) || !(f.size > 0 && f.size <= 640000) || String(f.data).length >= 860000 || f.expireAt !== c.expireAt) return bad("file"); files.push(f); }
        c.createdAt = now; st.cases[code] = c; st.files[code] = files; return send(200, { writeResults: [] });
      }
      if (u.startsWith("/up/")) {
        if ((req.headers["x-auth"] || "").toLowerCase() !== ADMIN) return send(403, { code: "permission-denied" });
        if (u === "/up/list") return send(200, Object.values(st.cases)); if (u === "/up/files") return send(200, st.files[j.code] || []);
        if (u === "/up/update") { const c = st.cases[j.code]; if (!c) return send(404, {}); for (const k of Object.keys(j.patch)) if (["reviewed", "note", "savedToFile"].includes(k)) c[k] = j.patch[k]; return send(200, {}); }
        if (u === "/up/delete") { delete st.cases[j.code]; delete st.files[j.code]; return send(200, {}); }
        return send(404, {});
      }
      if (u === "/auth/signin") { if (st.tooMany) return send(400, { code: "auth/too-many-requests" }); if (j.password === PASS && /@/.test(j.email)) return send(200, { email: j.email }); st.signinFails++; return send(400, { code: "auth/invalid-credential" }); }
      if (u === "/auth/google") { st.lastHint = j.hint; return send(200, { email: st.googleAs }); }
      if (u === "/auth/reset") { st.resets.push(j.email); return send(200, {}); }
      if (u === "/auth/link") { st.links.push(j); return send(200, {}); }
      if (u === "/fs/siteContent" || u === "/fs/siteImages") {
        const who = (req.headers["x-auth"] || "").toLowerCase(); if (who !== ADMIN) return send(403, { code: "permission-denied" });
        if (u === "/fs/siteContent") st.content = j.json; else st.images[j.path] = j.dataUrl; return send(200, {});
      }
      if (u === "/v1/projects/test/databases/(default)/documents/siteContent/main") { if (!st.content) return send(404, {}); return send(200, { fields: { json: { stringValue: st.content } } }); }
      if (u === "/v1/projects/test/databases/(default)/documents/siteImages") return send(200, { documents: Object.keys(st.images).map(p => ({ fields: { path: { stringValue: p }, dataUrl: { stringValue: st.images[p] } } })) });
      send(404, {});
    });
  });
  return { srv, st };
}
module.exports = { make, ADMIN, PASS };
if (require.main === module) { const { srv } = make(); srv.listen(+process.argv[2] || 8799, "127.0.0.1", () => console.log("fake backend up")); }
