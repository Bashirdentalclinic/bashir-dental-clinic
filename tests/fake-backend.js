/* Test double for Firebase Auth + Firestore REST (public read, admin-only write). NOT used in production. Run: node tests/fake-backend.js [port] */
const http = require("http");
const ADMIN = "bashirdentalclinic1426@gmail.com", PASS = "Correct-Horse-1";
function make() {
  const st = { content: null, images: {}, links: [], resets: [], googleAs: ADMIN, signinFails: 0, tooMany: false, log: [] };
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
      if (u === "/auth/signin") { if (st.tooMany) return send(400, { code: "auth/too-many-requests" }); if (j.password === PASS && /@/.test(j.email)) return send(200, { email: j.email }); st.signinFails++; return send(400, { code: "auth/invalid-credential" }); }
      if (u === "/auth/google") return send(200, { email: st.googleAs });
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
