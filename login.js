/* BASHIR DENTAL CLINIC — staff login page logic. Security truth: Firebase Authentication + firestore.rules decide who may write.
   Everything below (location check, lockout, extra e-mail-link step, session timeout) is a convenience / deterrent on top. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, cfg = window.BDC_FIREBASE || {}, C = window.CLINIC || {};
  var SL = Object.assign({ geofence: true, radiusM: 100, maxAccuracyM: 150, lat: 29.4661375, lng: 73.0350781 }, C.staffLogin || {});
  var drv = null, geo = { status: "unknown" }, mode = "pw", LS = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var LOCK_N = 5, LOCK_MS = 10 * 60 * 1000, LINK_OK_MS = 15 * 60 * 1000;
  function mask(e) { var p = String(e || "").split("@"); return p[0].slice(0, 1) + "•••" + (p[0].length > 4 ? p[0].slice(-3) : "") + "@" + (p[1] || ""); }
  function em() { return ($("#em").value || "").trim().toLowerCase(); }
  function emOk() { var e = em(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { msg("Type the admin Gmail address first.", "e"); $("#em").focus(); return ""; } LS.s("bdc_login_email", e); return e; }
  function showMask() { var e = em(); document.querySelectorAll(".maskA").forEach(function (x) { x.textContent = /@/.test(e) ? mask(e) : "(type it below)"; }); }
  function msg(t, c) { var m = $("#msg"); m.textContent = t || ""; m.className = "msg " + (c || ""); }
  function show(id, on) { var e = $(id); if (e) e.hidden = !on; }
  function lockLeft() { try { var o = JSON.parse(LS.g("bdc_login_fail") || "{}"); return o.until && o.until > Date.now() ? Math.ceil((o.until - Date.now()) / 60000) : 0; } catch (e) { return 0; } }
  function failed() { var o = {}; try { o = JSON.parse(LS.g("bdc_login_fail") || "{}"); } catch (e) {} o.n = (o.until && o.until < Date.now() ? 0 : o.n || 0) + 1; if (o.n >= LOCK_N) { o.until = Date.now() + LOCK_MS; o.n = 0; } LS.s("bdc_login_fail", JSON.stringify(o)); return o; }
  function okClear() { LS.s("bdc_login_fail", "{}"); }
  var TRUST_DAYS = Math.max(1, Math.min(90, +SL.trustDays || 30));
  function trustInfo() { try { var o = JSON.parse(LS.g("bdc_trust") || "null"); return o && o.id && o.exp > Date.now() ? o : null; } catch (e) { return null; } }
  function trustSet() { var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a); LS.s("bdc_trust", JSON.stringify({ id: Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""), exp: Date.now() + TRUST_DAYS * 864e5 })); }
  function trustClear() { try { localStorage.removeItem("bdc_trust"); } catch (e) {} }
  function linkVerified() { var t = +sessionStorage.getItem("bdc_link_ok") || 0; return Date.now() - t < LINK_OK_MS; }
  function errText(e) {
    var c = (e && (e.code || e.message)) || ""; if (/too-many-requests/.test(c)) return "Too many attempts. Firebase has paused this account for a while — wait and try again, or use “Forgot password”.";
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "E-mail or password is not correct.";
    if (/popup-closed|cancelled/.test(c)) return "Sign-in was cancelled."; if (/network/.test(c)) return "No internet connection."; if (/not-allowed|unauthorized/.test(c)) return "This account is not allowed here.";
    return "Sign-in failed (" + (c || "unknown") + ").";
  }
  var leaving = false;
  function goAdmin() { if (leaving) return; leaving = true; var n = /[?&]next=([\w.-]+)/.exec(location.search); location.replace((n && /^[\w-]+\.html$/.test(n[1]) ? n[1] : "admin.html")); }
  function trust(u, typed) { if (u && u.email && typed && u.email.toLowerCase() === typed.toLowerCase()) { try { sessionStorage.setItem("bdc_admin_email", typed.toLowerCase()); } catch (e) {} } }
  function afterAuth(u) { var typed = em(); trust(u, typed); if (!BDC_FB.allowed(u) || (typed && u.email.toLowerCase() !== typed)) { return drv.signOut().then(function () { msg("This account (" + (u && u.email) + ") is not allowed. Only the admin Gmail can sign in.", "e"); failed(); }); } okClear(); try { var tb = $("#trustDev"); if (tb && tb.checked && (SL.geofence === false || geo.status === "inside" || linkVerified())) trustSet(); } catch (e) {} goAdmin(); }
  function guard() { var m = lockLeft(); if (m) { msg("Too many wrong attempts. Please wait " + m + " minute(s).", "e"); return false; } return true; }
  function tabs() {
    var T = [["pw", "Password"], ["google", "Google"], ["link", "E-mail link"], ["forgot", "Forgot?"]];
    $("#mtabs").innerHTML = T.map(function (t) { return '<button type="button" role="tab" data-m="' + t[0] + '" class="' + (mode === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("");
    show("#formPw", mode === "pw"); show("#pGoogle", mode === "google"); show("#pLink", mode === "link"); show("#pForgot", mode === "forgot");
  }
  function applyGeo() {
    var g = $("#geo"), need = SL.geofence !== false, st = geo.status;
    var outside = need && st !== "inside", needLink = outside && !linkVerified();
    g.hidden = !need; if (need) {
      g.className = "geo " + (st === "inside" ? "ok" : st === "unknown" ? "" : st === "denied" || st === "error" ? "err" : "bad");
      g.textContent = st === "inside" ? "✓ You are at the clinic (" + geo.distanceM + " m from it, GPS ±" + geo.accuracyM + " m)." : st === "outside" ? "You are about " + geo.distanceM + " m from the clinic (limit " + SL.radiusM + " m). An extra e-mail check is needed." :
        st === "inaccurate" ? "Your GPS is not accurate enough (±" + geo.accuracyM + " m). Move near a window / enable high accuracy and press the button again." : st === "denied" ? "Location permission was denied. Allow location in the browser, or use the extra e-mail check." : st === "error" ? "Could not read your location (" + (geo.err || "timeout") + ")." : "Press the button to check your location.";
    }
    show("#btnGeo", need && st !== "inside");
    var ready = !need || st !== "unknown";
    show("#stepLink", ready && needLink); show("#stepPw", ready && !needLink);
    if (ready && !needLink) { if (outside) { mode = "pw"; $("#mtabs").hidden = false; [].forEach.call(document.querySelectorAll("#mtabs [data-m=google],#mtabs [data-m=link]"), function (b) { b.hidden = true; }); } tabs(); if (outside) [].forEach.call(document.querySelectorAll("#mtabs [data-m=google],#mtabs [data-m=link]"), function (b) { b.hidden = true; }); }
  }
  function checkGeo() {
    if (!navigator.geolocation) { geo = { status: "error", err: "not supported" }; return applyGeo(); }
    msg("Checking your location…");
    navigator.geolocation.getCurrentPosition(function (p) {
      var r = BDC_GEO.evaluate({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }, { lat: SL.lat, lng: SL.lng }, { radiusM: SL.radiusM, maxAccuracyM: SL.maxAccuracyM });
      geo = r; if (/^Checking/.test($("#msg").textContent)) msg(""); applyGeo();
    }, function (er) { geo = { status: er.code === 1 ? "denied" : "error", err: er.message }; if (/^Checking/.test($("#msg").textContent)) msg(""); applyGeo(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }
  function sendLink() {
    if (!guard()) return; msg("Sending the link…"); sessionStorage.setItem("bdc_need_pw", SL.geofence !== false && geo.status !== "inside" ? "1" : "");
    var e = emOk(); if (!e) return; drv.sendLink(e, location.origin + location.pathname).then(function () { msg("Link sent to " + mask(e) + ". Open it on this device, then come back here.", "o"); }).catch(function (e) { msg(errText(e), "e"); });
  }
  function boot() {
    $("#em").value = cfg.adminEmail || LS.g("bdc_login_email") || ""; showMask(); $("#em").addEventListener("input", showMask);
    $("#btnWa").href = "https://wa.me/" + (cfg.recoveryWhatsApp || "923070745426") + "?text=" + encodeURIComponent("Password reset request for the Bashir Dental Clinic website staff login. Please help me regain access.");
    if (!BDC_FB.configured()) { show("#nocfg", true); return; }
    BDC_FB.init().then(function (d) {
      drv = d; return d.setSession && d.setSession();
    }).then(function () {
      drv.onAuth(function (u) { if (u && BDC_FB.allowed(u) && !sessionStorage.getItem("bdc_pw_pending")) goAdmin(); });
      if (drv.isLink(location.href)) {
        msg("Checking the link…"); if (sessionStorage.getItem("bdc_need_pw")) sessionStorage.setItem("bdc_pw_pending", "1");
        var le = LS.g("bdc_login_email") || em() || (window.prompt("Confirm the admin Gmail you used for the link:") || "").trim().toLowerCase(); return drv.completeLink(le, location.href).then(function (u) {
          history.replaceState(null, "", location.pathname);
          trust(u, le); if (!BDC_FB.allowed(u)) return drv.signOut().then(function () { sessionStorage.removeItem("bdc_pw_pending"); msg("This account is not allowed.", "e"); });
          if (sessionStorage.getItem("bdc_need_pw")) { sessionStorage.setItem("bdc_link_ok", String(Date.now())); sessionStorage.setItem("bdc_pw_pending", "1"); return drv.signOut().then(function () { sessionStorage.removeItem("bdc_pw_pending"); msg("Step 1 done ✓ — now enter your password (Step 2).", "o"); applyGeo(); }); }
          goAdmin();
        }).catch(function (e) { msg("The link is not valid or has expired. Send a new one. (" + ((e && e.code) || "error") + ")", "e"); });
      }
    }).catch(function (e) { msg("Could not reach Firebase (" + (e && e.message) + "). Check the internet and the settings in firebase-config.js.", "e"); });
    var ti = trustInfo(); $("#trustDays").textContent = TRUST_DAYS; $("#btnForget").onclick = function () { trustClear(); location.reload(); };
    if (ti && SL.geofence !== false) { geo = { status: "inside", distanceM: 0, accuracyM: 0, trusted: true }; show("#geo", true); applyGeo(); var gg = $("#geo"); gg.className = "geo ok"; gg.textContent = "✓ Trusted device until " + new Date(ti.exp).toLocaleDateString() + " — location check skipped. Password is still required."; show("#btnGeo", false); show("#btnForget", true); $("#trustBox").hidden = true; }
    else if (SL.geofence !== false) { $("#btnGeo").onclick = checkGeo; show("#geo", true); applyGeo(); if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: "geolocation" }).then(function (p) { if (p.state === "granted") checkGeo(); }).catch(function () {}); } else { geo = { status: "inside", distanceM: 0, accuracyM: 0 }; $("#geo").hidden = true; applyGeo(); }
  }
  $("#mtabs").addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); if (b) { mode = b.dataset.m; tabs(); msg(""); } });
  $("#formPw").addEventListener("submit", function (e) {
    e.preventDefault(); if (!guard() || !drv) return; var mail = emOk(); if (!mail) return; var pw = $("#pw").value; if (!pw) { msg("Enter the password.", "e"); return; }
    $("#btnPw").disabled = true; msg("Signing in…");
    sessionStorage.setItem("bdc_pw_pending", "1");
    drv.signIn(mail, pw).then(function (u) { sessionStorage.removeItem("bdc_pw_pending"); return afterAuth(u); }).catch(function (er) { sessionStorage.removeItem("bdc_pw_pending"); var o = failed(); msg(errText(er) + (o.until ? " Locked for 10 minutes." : ""), "e"); }).then(function () { $("#btnPw").disabled = false; });
  });
  function google() { if (!guard() || !drv) return; msg("Opening Google…"); var e = emOk(); if (!e) return; drv.signInGoogle(e).then(afterAuth).catch(function (e) { msg(errText(e), "e"); }); }
  $("#btnGoogle").onclick = google; $("#btnGoogle2").onclick = google;
  $("#btnSendLink").onclick = sendLink; $("#btnLink2").onclick = sendLink; $("#btnLink3").onclick = sendLink;
  $("#btnReset").onclick = function () { if (!drv) return; var e = emOk(); if (!e) return; msg("Sending…"); drv.sendReset(e).then(function () { msg("If the account exists, a reset link was sent to " + mask(e) + ". Check Inbox and Spam.", "o"); }).catch(function (e) { msg(errText(e), "e"); }); };
  boot();
})();
