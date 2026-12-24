/* BASHIR DENTAL CLINIC — Firebase helper for the staff-login + admin pages only (loaded lazily; patients never download it).
   Uses the official Firebase "compat" SDK from Google's CDN. Test mode (window.BDC_TEST_BACKEND) swaps in a fake server. */
(function () {
  var cfg = window.BDC_FIREBASE || {}, SDK = "https://www.gstatic.com/firebasejs/10.14.1/", ready = null, drv = null;
  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error("Could not load " + src)); }; document.head.appendChild(s); }); }
  function configured() { return !!(window.BDC_TEST_BACKEND || (cfg.apiKey && cfg.projectId && cfg.authDomain)); }
  // Client-side check only (convenience): the real gate is firestore.rules. cfg.adminEmail is optional and normally EMPTY (public file); then the address typed on the login page (kept for this tab only) is used.
  function allowed(u) { if (!u || !u.email || u.emailVerified === false) return false; var a = String(cfg.adminEmail || ""); if (!a) { try { a = sessionStorage.getItem("bdc_admin_email") || ""; } catch (e) {} } return !!a && u.email.toLowerCase() === a.toLowerCase(); }
  function real() {
    var auth = firebase.auth(), db = firebase.firestore(), TS = firebase.firestore.FieldValue.serverTimestamp;
    var norm = function (u) { return u ? { email: u.email, uid: u.uid, emailVerified: u.emailVerified } : null; };
    return {
      setSession: function () { return auth.setPersistence(firebase.auth.Auth.Persistence.SESSION); },
      onAuth: function (cb) { return auth.onAuthStateChanged(function (u) { cb(norm(u)); }); },
      signIn: function (e, p) { return auth.signInWithEmailAndPassword(e, p).then(function (r) { return norm(r.user); }); },
      signInGoogle: function (hint) { var pr = new firebase.auth.GoogleAuthProvider(); pr.setCustomParameters(hint ? { login_hint: hint, prompt: "select_account" } : { prompt: "select_account" }); return auth.signInWithPopup(pr).then(function (r) { return norm(r.user); }); },
      sendReset: function (e) { return auth.sendPasswordResetEmail(e); },
      sendLink: function (e, url) { return auth.sendSignInLinkToEmail(e, { url: url, handleCodeInApp: true }); },
      isLink: function (url) { return auth.isSignInWithEmailLink(url); },
      completeLink: function (e, url) { return auth.signInWithEmailLink(e, url).then(function (r) { return norm(r.user); }); },
      signOut: function () { return auth.signOut(); },
      getContent: function () { return db.collection("siteContent").doc("main").get().then(function (d) { return d.exists ? JSON.parse(d.data().json) : null; }); },
      saveContent: function (o, by) { return db.collection("siteContent").doc("main").set({ json: JSON.stringify(o), updatedAt: TS(), by: by || "" }); },
      saveImage: function (path, dataUrl) { return db.collection("siteImages").doc(path.replace(/[^A-Za-z0-9]/g, "_")).set({ path: path, dataUrl: dataUrl, updatedAt: TS() }); },
      listCases: function () { return db.collection("caseUploads").get().then(function (q) { return q.docs.map(function (d) { var x = d.data(); x.createdAt = x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : 0; x.expireAt = x.expireAt && x.expireAt.toMillis ? x.expireAt.toMillis() : 0; return x; }); }); },
      getFiles: function (code) { return db.collection("caseUploads").doc(code).collection("files").orderBy("idx").get().then(function (q) { return q.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); }); },
      updateCase: function (code, patch) { return db.collection("caseUploads").doc(code).update(patch); },
      deleteCase: function (code) { var ref = db.collection("caseUploads").doc(code); return ref.collection("files").get().then(function (q) { var b = db.batch(); q.forEach(function (d) { b.delete(d.ref); }); b.delete(ref); return b.commit(); }); },
      sweepExpired: function () { var now = firebase.firestore.Timestamp.now(), self = this, n = 0;
        return db.collection("caseUploads").where("expireAt", "<", now).get().then(function (q) { return Promise.all(q.docs.map(function (d) { n++; return self.deleteCase(d.id); })); })
          .then(function () { return db.collectionGroup("files").where("expireAt", "<", now).get(); }).then(function (q) { var b = db.batch(), k = 0; q.forEach(function (d) { b.delete(d.ref); k++; }); n += k ? 0 : 0; return k ? b.commit().then(function () { return k; }) : 0; }).then(function (k) { return n; }); },
      listImages: function () { return db.collection("siteImages").get().then(function (q) { var m = {}; q.forEach(function (d) { m[d.data().path] = d.data().dataUrl; }); return m; }); }
    };
  }
  function init() {
    if (ready) return ready;
    if (window.BDC_TEST_BACKEND) ready = load("fb-fake.js").then(function () { drv = window.BDC_FakeFB(window.BDC_TEST_BACKEND); return drv; });
    else if (!configured()) ready = Promise.reject(new Error("not-configured"));
    else ready = load(SDK + "firebase-app-compat.js").then(function () { return Promise.all([load(SDK + "firebase-auth-compat.js"), load(SDK + "firebase-firestore-compat.js")]); })
      .then(function () { firebase.initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId }); drv = real(); return drv; });
    return ready;
  }
  window.BDC_FB = { configured: configured, init: init, allowed: allowed, cfg: cfg };
})();
