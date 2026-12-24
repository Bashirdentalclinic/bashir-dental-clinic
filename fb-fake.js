/* TEST ONLY — a stand-in for the Firebase driver (see fb.js). It is loaded ONLY when window.BDC_TEST_BACKEND is set by the automated tests;
   real visitors and the real admin never load it. It talks to tests/fake-backend.js, which imitates Firebase error codes and the Firestore rules. */
window.BDC_FakeFB = function (base) {
  var KEY = "bdc_fake_user", subs = [];
  function user() { try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function set(u) { if (u) sessionStorage.setItem(KEY, JSON.stringify(u)); else sessionStorage.removeItem(KEY); subs.forEach(function (f) { f(u); }); }
  function post(path, body, auth) { return fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", "X-Auth": auth || "" }, body: JSON.stringify(body || {}) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.code || "error"); e.code = j.code; throw e; } return j; }); }); }
  var cfg = window.BDC_FIREBASE || {};
  return {
    setSession: function () { return Promise.resolve(); },
    onAuth: function (cb) { subs.push(cb); setTimeout(function () { cb(user()); }, 0); },
    signIn: function (e, p) { return post("/auth/signin", { email: e, password: p }).then(function (j) { var u = { email: j.email, uid: "u1", emailVerified: true }; set(u); return u; }); },
    signInGoogle: function (hint) { return post("/auth/google", { hint: hint || "" }).then(function (j) { var u = { email: j.email, uid: "g1", emailVerified: true }; set(u); return u; }); },
    sendReset: function (e) { return post("/auth/reset", { email: e }); },
    sendLink: function (e, url) { return post("/auth/link", { email: e, url: url }); },
    isLink: function (url) { return /[?&]fakeLink=1/.test(url); },
    completeLink: function (e, url) { var m = /[?&]email=([^&]+)/.exec(url); var em = m ? decodeURIComponent(m[1]) : e; var u = { email: em, uid: "l1", emailVerified: true }; set(u); return Promise.resolve(u); },
    signOut: function () { set(null); return Promise.resolve(); },
    getContent: function () { return fetch(base + "/v1/projects/test/databases/(default)/documents/siteContent/main").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { return d && d.fields ? JSON.parse(d.fields.json.stringValue) : null; }); },
    saveContent: function (o, by) { var u = user(); return post("/fs/siteContent", { json: JSON.stringify(o), by: by }, u && u.email); },
    saveImage: function (path, dataUrl) { var u = user(); return post("/fs/siteImages", { path: path, dataUrl: dataUrl }, u && u.email); },
    listCases: function () { var u = user(); return post("/up/list", {}, u && u.email); },
    getFiles: function (code) { var u = user(); return post("/up/files", { code: code }, u && u.email); },
    updateCase: function (code, patch) { var u = user(); return post("/up/update", { code: code, patch: patch }, u && u.email); },
    deleteCase: function (code) { var u = user(); return post("/up/delete", { code: code }, u && u.email); },
    sweepExpired: function () { var u = user(), now = Date.now(); return post("/up/list", {}, u && u.email).then(function (l) { var dead = l.filter(function (c) { return c.expireAt < now; }); return Promise.all(dead.map(function (c) { return post("/up/delete", { code: c.code }, u.email); })).then(function () { return dead.length; }); }); },
    listImages: function () { return Promise.resolve({}); }
  };
};
