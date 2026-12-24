/* BASHIR DENTAL CLINIC — Website Settings (admin.html)
   Edits a small "settings.json" and publishes it to the GitHub repository through the GitHub Contents API,
   straight from this browser. The access token is kept ONLY in this browser (localStorage/sessionStorage) and is never written to any file. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var DEF = JSON.parse(JSON.stringify(window.CLINIC));
  DEF.treatments = JSON.parse(JSON.stringify(window.CLINIC_TREATMENTS || []));
  DEF.facilities = JSON.parse(JSON.stringify(window.CLINIC_FACILITIES || []));
  var THEMES = window.CLINIC_THEMES, UR = window.I18N_UR || {};
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  var S = {}, E = null, FILES = {}, tab = "theme", live = {}, dirty = false, texts = null, saveT, prevT;
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

  // ---------- helpers ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function merge(dst, src, path) {   // identical rules to site.js
    Object.keys(src || {}).forEach(function (k) {
      var p = path ? path + "." + k : k, v = src[k];
      if (isObj(v) && isObj(dst[k])) merge(dst[k], v, p);
      else if (Array.isArray(v) && Array.isArray(dst[k]) && (p === "treatments" || p === "facilities")) dst[k] = mergeById(dst[k], v);
      else dst[k] = v;
    });
  }
  function mergeById(def, over) {
    var out = [], seen = {};
    over.forEach(function (o, i) { var d = o.id ? def.filter(function (x) { return x.id === o.id; })[0] : def[i]; var r = d ? clone(d) : {}; merge(r, o, "_"); out.push(r); if (o.id) seen[o.id] = 1; });
    def.forEach(function (d) { if (d.id && !seen[d.id]) out.push(d); });
    return out;
  }
  function effective() { var e = clone(DEF), s = clone(S); delete s.texts; delete s.images; merge(e, s, ""); e.texts = S.texts || {}; e.images = S.images || {}; return e; }
  function segs(p) { return p.split("."); }
  function child(o, k) { if (o == null) return undefined; if (k.charAt(0) === "#") { return Array.isArray(o) ? o.filter(function (x) { return x.id === k.slice(1); })[0] : undefined; } return o[k]; }
  function getP(root, p) { var o = root; segs(p).forEach(function (k) { o = child(o, k); }); return o; }
  function setP(root, p, val, create) {
    var a = segs(p), o = root;
    for (var i = 0; i < a.length - 1; i++) {
      var k = a[i], nx = child(o, k);
      if (nx == null) {
        if (!create) return;
        if (k.charAt(0) === "#") { nx = { id: k.slice(1) }; o.push(nx); } else { nx = /^\d+$/.test(a[i + 1]) ? [] : {}; o[k] = nx; }
      }
      o = nx;
    }
    var last = a[a.length - 1]; o[last] = val;
  }
  function ensureTop(p) {
    var top = segs(p)[0];
    if (top.indexOf("#") === 0 || top === "texts" || top === "images") return;
    if (top === "treatments" || top === "facilities") { if (!Array.isArray(S[top])) S[top] = []; return; }
    if (S[top] === undefined) S[top] = clone(E[top]);
  }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 3200); }
  function markDirty() { dirty = true; $("#dirty").hidden = false; clearTimeout(saveT); saveT = setTimeout(saveDraft, 400); schedulePreview(); }
  function saveDraft() { LS.set("bdc_draft_admin", JSON.stringify(S)); var fs = {}; Object.keys(FILES).forEach(function (k) { if (FILES[k].dataUrl && FILES[k].b64.length < 400000) fs[k] = FILES[k].dataUrl; }); LS.set("bdc_files_admin", JSON.stringify(fs)); }
  function L(o) { return o && (o.en || ""); }

  // ---------- field builders ----------
  function F(label, p, o) {
    o = o || {}; var v = getP(E, p), type = o.type || "text", attr = ' data-p="' + p + '" data-t="' + type + '"';
    if (type === "lines") v = (v || []).join("\n");
    var cls = o.ur ? " ur" : "", dir = o.ur ? ' dir="rtl" lang="ur"' : "";
    var inp = type === "lines" || o.area ? '<textarea' + attr + ' class="' + cls + '"' + dir + ">" + esc(v) + "</textarea>" : '<input type="' + (type === "number" ? "number" : (o.kind || "text")) + '"' + attr + ' class="' + cls + '"' + dir + ' value="' + esc(v) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + ">";
    return '<label class="f">' + label + (o.hint ? " <small>" + o.hint + "</small>" : "") + inp + "</label>";
  }
  function BI(label, p, o) { o = o || {}; return F(label + " (English)", p + ".en", o) + F(label + " (اردو)", p + ".ur", Object.assign({}, o, { ur: true })); }
  function CHK(label, p) { return '<label class="chk"><input type="checkbox" data-p="' + p + '" data-t="bool"' + (getP(E, p) ? " checked" : "") + "> " + label + "</label>"; }

  document.addEventListener("input", onEdit); document.addEventListener("change", onEdit);
  function onEdit(e) {
    var el = e.target, p = el.dataset && el.dataset.p; if (!p || (e.type === "input" && (el.type === "checkbox" || el.type === "radio" || el.type === "color" && false))) return;
    var t = el.dataset.t, val = el.value;
    if (t === "bool") val = el.checked; else if (t === "num") val = val === "" ? "" : Number(val); else if (t === "lines") val = val.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    if (t === "price") val = val === "" ? undefined : Number(val);
    ensureTop(p); setP(S, p, val, true); E = effective(); markDirty();
    if (el.dataset.after) AFTER[el.dataset.after](el);
  }
  var AFTER = {
    color: function (el) { var th = S.theme; th.preset = "custom"; var tp = $("#themeTitle"); if (tp) tp.textContent = "Custom"; document.querySelectorAll(".theme").forEach(function (b) { b.classList.remove("on"); }); contrast(); postTheme(); },
    key: function () {}
  };

  // ---------- tabs ----------
  var TABS = [["theme", "🎨 Colours / رنگ"], ["contact", "📞 Contact & timings / رابطہ"], ["team", "👩‍⚕️ Team / ٹیم"], ["treat", "🦷 Treatments / علاج"], ["prices", "💰 Prices / ریٹ"], ["videos", "🎬 Videos / ویڈیوز"], ["home", "🏠 Home & reviews / ہوم"], ["images", "🖼 Pictures / تصاویر"], ["media", "🎞 Home posters & videos / پوسٹر اور ویڈیو"], ["texts", "✏️ Texts / عبارتیں"], ["design", "🖼 Design / ڈیزائن"], ["uploads", "📷 Patient uploads / مریضوں کی تصاویر"], ["site", "📣 Notice & extras / نوٹس"], ["est", "🧮 Estimator / تخمینہ"], ["publish", "🚀 Publish & backup / شائع کریں"]];
  function drawTabs() { $("#tabs").innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + "</button>"; }).join(""); }
  $("#tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); window.scrollTo(0, 0); } });
  var RB = false;
  function render() { if (RB) return; RB = true; try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (x) {} RB = false; E = effective(); drawTabs(); var r = VIEWS[tab](); $("#panel").innerHTML = r; if (AFTERRENDER[tab]) AFTERRENDER[tab](); }
  var AFTERRENDER = {};

  // ---------- THEME ----------
  function lum(c) { var n = parseInt(String(c).replace("#", ""), 16); var x = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * x[0] + .7152 * x[1] + .0722 * x[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function contrast() {
    var t = (getP(effective(), "theme")), msgs = [];
    if (ratio(t.primary, "#FFFFFF") < 4.5) msgs.push("Main colour is too light for white text (contrast " + ratio(t.primary, "#FFFFFF").toFixed(1) + ":1). Choose a darker blue.");
    if (ratio(t.text, t.bg) < 4.5) msgs.push("Text colour does not stand out enough on the background (" + ratio(t.text, t.bg).toFixed(1) + ":1).");
    if (ratio(t.secondary, "#FFFFFF") < 7) msgs.push("Dark colour should be quite dark (it carries white text).");
    var b = $("#contrast"); if (b) b.innerHTML = msgs.length ? '<div class="warn">⚠ ' + msgs.join("<br>⚠ ") + "</div>" : '<div class="ok">✓ Colours are easy to read.</div>';
  }
  function postTheme() { var f = $("#prevFrame"); if (f && f.contentWindow) { var ee = effective(); f.contentWindow.postMessage({ type: "bdc-theme", theme: ee.theme, layout: ee.layout }, "*"); } }
  VIEWS_THEME = function () {
    var t = E.theme;
    return '<div class="card"><h2>Colour theme <span class="ur">· رنگوں کی تھیم</span></h2><p class="hint">Pick a ready-made theme or choose your own colours. The default is the blue + white of the clinic poster. Current: <b id="themeTitle">' + esc(t.preset || "custom") + "</b></p><div class=\"themes\">" +
      Object.keys(THEMES).map(function (k) { var th = THEMES[k]; return '<button type="button" class="theme' + (t.preset === k ? " on" : "") + '" data-theme="' + k + '"><div class="sw"><i style="background:' + th.primary + '"></i><i style="background:' + th.secondary + '"></i><i style="background:' + th.accent + '"></i><i style="background:' + th.bg + ';border:1px solid #ddd"></i></div><strong>' + esc(th.label.en) + '</strong><br><span class="ur">' + esc(th.label.ur) + "</span></button>"; }).join("") + "</div>" +
      '<h3>Your own colours / اپنی مرضی کے رنگ</h3><div class="colors">' +
      [["primary", "Main colour / مین رنگ"], ["secondary", "Dark colour / گہرا رنگ"], ["accent", "Button colour / بٹن کا رنگ"], ["bg", "Page background / پس منظر"], ["text", "Text colour / تحریر"]].map(function (c) { return '<label class="f">' + c[1] + '<input type="color" data-p="theme.' + c[0] + '" data-t="text" data-after="color" value="' + t[c[0]] + '"></label>'; }).join("") +
      '</div><div id="contrast"></div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="themeReset">Back to poster blue / ڈیفالٹ</button><button type="button" class="btn ghost" data-openprev>👁 Show preview</button></div></div>';
  };
  document.addEventListener("click", function (e) {
    var th = e.target.closest("[data-theme]"); if (th) { var k = th.dataset.theme; ensureTop("theme.x"); S.theme = Object.assign({ preset: k }, THEMES[k]); delete S.theme.label; markDirty(); render(); return; }
    if (e.target.id === "themeReset") { S.theme = Object.assign({ preset: "poster" }, THEMES.poster); delete S.theme.label; markDirty(); render(); }
    if (e.target.closest("[data-openprev]")) openPrev();
  });
  AFTERRENDER.theme = contrast;

  // ---------- CONTACT ----------
  function hoursStr(d) { return (E.hours[d] || []).join(", "); }
  function VIEWS_CONTACT() {
    var h = "";
    DAYS.forEach(function (d) { h += '<label class="f">' + d + ' <small>e.g. 09:00-14:00, 15:30-19:00 &nbsp;(leave empty = closed)</small><input type="text" data-hours="' + d + '" value="' + esc(hoursStr(d)) + '"></label>' + '<label class="chk" style="margin-bottom:8px"><input type="checkbox" data-p="hoursTbc.' + d + '" data-t="bool"' + (E.hoursTbc && E.hoursTbc[d] ? " checked" : "") + '> "time to be confirmed" note on ' + d + "</label>"; });
    return '<div class="card"><h2>Clinic details / کلینک کی تفصیل</h2><div class="grid2">' + BI("Clinic name", "name") + BI("Tagline", "tagline") + F("WhatsApp number", "whatsapp", { hint: "digits only, with country code, e.g. 923070745426" }) + F("Email", "email", { kind: "email" }) +
      F("Phone 1 — shown as", "phones.0.label") + F("Phone 1 — dial number", "phones.0.tel", { hint: "+92…" }) + F("Phone 2 — shown as", "phones.1.label") + F("Phone 2 — dial number", "phones.1.tel") +
      BI("Address", "address", { area: true }) + F("Plus Code", "location.plusCode", { hint: "e.g. F28P+F24" }) + F("Map search text", "location.query", { hint: "used by the map & directions" }) + BI("Location address text", "location.address", { area: true }) + F("Latitude (optional)", "location.lat", { hint: "e.g. 29.2xxxx" }) + F("Longitude (optional)", "location.lng", { hint: "e.g. 72.8xxxx" }) + "</div></div>" +
      '<div class="card"><h2>Timings / اوقات</h2><p class="hint">24-hour clock, Pakistan time. Two ranges separated by a comma.</p><div class="grid2">' + h + "</div></div>";
  }
  document.addEventListener("input", function (e) {
    var d = e.target.dataset && e.target.dataset.hours; if (!d) return;
    var arr = e.target.value.split(",").map(function (x) { return x.trim().replace(/\s+/g, ""); }).filter(Boolean), ok = arr.every(function (x) { return /^\d{1,2}:\d{2}-\d{1,2}:\d{2}$/.test(x); });
    e.target.style.borderColor = ok ? "" : "#B3261E"; if (!ok) return;
    ensureTop("hours.x"); S.hours[d] = arr.map(function (x) { return x.replace(/^(\d):/, "0$1:").replace(/-(\d):/, "-0$1:"); }); E = effective(); markDirty();
  });

  // ---------- TEAM ----------
  function initials(n) { return (n || "?").replace(/^dr\.?\s*/i, "").split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase(); }
  function photoSrc(p) { return !p ? "" : (FILES[p] ? FILES[p].dataUrl : p); }
  var DSHOW = [["qualifications", "Qualifications"], ["experience", "Experience"], ["pmdc", "PMDC no."], ["specialities", "Specialities"], ["past", "Past positions"], ["bio", "About / bio"], ["languages", "Languages"], ["timings", "Timings"], ["phone", "Phone"], ["note", "Note"]];
  function dentistCard(d, i, n) {
    var b = "team.dentists." + i + ".", arch = d.archived;
    return '<div class="item' + (arch ? " arch" : "") + '"><div class="item-h"><div class="av">' + (d.photo ? '<img src="' + esc(photoSrc(d.photo)) + '" alt="">' : esc(initials(L(d.name)))) + "</div><strong>" + esc(L(d.name) || "(new dentist)") + (arch ? ' <span class="tag">Left the clinic — hidden</span>' : "") + "</strong>" +
      '<button type="button" class="btn ghost sm" data-mv="dentists:' + i + ':-1"' + (i === 0 ? " disabled" : "") + '>↑</button><button type="button" class="btn ghost sm" data-mv="dentists:' + i + ':1"' + (i === n - 1 ? " disabled" : "") + ">↓</button>" +
      '<button type="button" class="btn ghost sm" data-photo="dentists:' + i + '">📷 Photo</button>' + (d.photo ? '<button type="button" class="btn ghost sm" data-nophoto="dentists:' + i + '">Remove photo</button>' : "") +
      (arch ? '<button type="button" class="btn ghost sm" data-arch="dentists:' + i + ':0">↩ Restore</button><button type="button" class="btn danger sm" data-del="dentists:' + i + '">Delete for good</button>' : '<button type="button" class="btn danger sm" data-arch="dentists:' + i + ':1">Left the clinic</button>') + "</div>" +
      '<div class="grid2">' + BI("Full name", b + "name") + BI("Designation", b + "designation") + BI("Qualifications", b + "qualifications") + F("PMDC number", b + "pmdc") + F("Experience (years)", b + "experience", { type: "num", hint: "only if confirmed" }) + BI("Specialities", b + "specialities") +
      BI("About (bio)", b + "bio", { area: true }) + F("Past positions — English (one per line)", b + "past.en", { type: "lines" }) + F("Past positions — اردو (ہر سطر میں ایک)", b + "past.ur", { type: "lines", ur: true }) +
      F("Languages", b + "languages", { ph: "Urdu, Punjabi, English" }) + BI("Timings / days", b + "timings") + F("Phone (optional)", b + "phone") + BI("Note", b + "note") + "</div>" +
      '<p class="hint"><b>Show on website</b> — tick only what is confirmed and correct:</p><div class="showrow">' + DSHOW.map(function (x) { return CHK(x[1], b + "show." + x[0]); }).join("") + "</div></div>";
  }
  function staffCard(d, i, n) {
    var b = "team.staff." + i + ".", arch = d.archived;
    return '<div class="item' + (arch ? " arch" : "") + '"><div class="item-h"><div class="av">' + (d.photo ? '<img src="' + esc(photoSrc(d.photo)) + '" alt="">' : esc(initials(L(d.name)))) + "</div><strong>" + esc(L(d.name) || "(new staff member)") + " — " + esc(L(d.designation)) + (arch ? ' <span class="tag">Left — hidden</span>' : "") + "</strong>" +
      '<button type="button" class="btn ghost sm" data-mv="staff:' + i + ':-1"' + (i === 0 ? " disabled" : "") + '>↑</button><button type="button" class="btn ghost sm" data-mv="staff:' + i + ':1"' + (i === n - 1 ? " disabled" : "") + ">↓</button>" +
      '<button type="button" class="btn ghost sm" data-photo="staff:' + i + '">📷 Photo</button>' + (d.photo ? '<button type="button" class="btn ghost sm" data-nophoto="staff:' + i + '">Remove photo</button>' : "") +
      (arch ? '<button type="button" class="btn ghost sm" data-arch="staff:' + i + ':0">↩ Restore</button><button type="button" class="btn danger sm" data-del="staff:' + i + '">Delete for good</button>' : '<button type="button" class="btn danger sm" data-arch="staff:' + i + ':1">Left the clinic</button>') + "</div>" +
      '<div class="grid2">' + BI("Name", b + "name") + BI("Designation", b + "designation", { ph: "Receptionist / Assistant / Technician" }) + BI("Qualification (optional, e.g. DHMS)", b + "qualifications") + F("Phone for call/WhatsApp (optional)", b + "phone") + '<label class="f">Position on the Team list<select data-p="' + b + 'position" data-t="text"><option value="after"' + (d.position !== "before" ? " selected" : "") + '>After the dentists</option><option value="before"' + (d.position === "before" ? " selected" : "") + '>Before the dentists (owner / in-charge)</option></select></label>' + BI("Short bio (optional)", b + "bio", { area: true }) + "</div>" + CHK("Show on website", b + "show") + "</div>";
  }
  function VIEWS_TEAM() {
    var ds = E.team.dentists, st = E.team.staff;
    return '<div class="card"><h2>Dentists / ڈینٹسٹس</h2><p class="hint">Add a new dentist when someone joins. When a dentist leaves, press <b>“Left the clinic”</b> — they disappear from the website but stay here, so you can bring them back. The website shows the full name everywhere. Details you are not sure about stay <b>unticked</b>.</p>' +
      ds.map(function (d, i) { return dentistCard(d, i, ds.length); }).join("") + '<button type="button" class="btn primary" data-add="dentists">＋ Add a dentist</button></div>' +
      '<div class="card"><h2>Staff / عملہ</h2><p class="hint">Receptionist, assistant, technician, nurse, lab… Name, photo and designation.</p>' + (st.length ? st.map(function (d, i) { return staffCard(d, i, st.length); }).join("") : '<p class="hint">No staff added yet.</p>') + '<button type="button" class="btn primary" data-add="staff">＋ Add a staff member</button></div>';
  }
  function newId(p) { return p + Date.now().toString(36); }
  document.addEventListener("click", function (e) {
    var a;
    if ((a = e.target.closest("[data-add]"))) {
      var kind = a.dataset.add; ensureTop("team.x"); var list = S.team[kind];
      list.push(kind === "dentists" ? { id: newId("d"), archived: false, name: { en: "", ur: "" }, designation: { en: "Dentist", ur: "ڈینٹسٹ" }, qualifications: { en: "", ur: "" }, pmdc: "", experience: "", specialities: { en: "", ur: "" }, bio: { en: "", ur: "" }, past: { en: [], ur: [] }, languages: "", timings: { en: "", ur: "" }, photo: "", phone: "", note: { en: "", ur: "" }, show: { designation: true, qualifications: true } } : { id: newId("s"), archived: false, name: { en: "", ur: "" }, designation: { en: "", ur: "" }, bio: { en: "", ur: "" }, photo: "", show: true });
      markDirty(); render(); toast("Added — fill in the details below."); return;
    }
    if ((a = e.target.closest("[data-mv]"))) { var m = a.dataset.mv.split(":"); ensureTop("team.x"); var l = S.team[m[0]], i = +m[1], j = i + +m[2]; var t = l[i]; l[i] = l[j]; l[j] = t; markDirty(); render(); return; }
    if ((a = e.target.closest("[data-arch]"))) { var m2 = a.dataset.arch.split(":"); ensureTop("team.x"); S.team[m2[0]][+m2[1]].archived = m2[2] === "1"; markDirty(); render(); toast(m2[2] === "1" ? "Hidden from the website (kept here — you can restore)." : "Restored."); return; }
    if ((a = e.target.closest("[data-del]"))) { var m3 = a.dataset.del.split(":"); if (confirm("Delete this person permanently from the settings? This cannot be undone (except by restoring a backup).")) { ensureTop("team.x"); S.team[m3[0]].splice(+m3[1], 1); markDirty(); render(); } return; }
    if ((a = e.target.closest("[data-nophoto]"))) { var m4 = a.dataset.nophoto.split(":"); ensureTop("team.x"); S.team[m4[0]][+m4[1]].photo = ""; markDirty(); render(); return; }
    if ((a = e.target.closest("[data-photo]"))) { var m5 = a.dataset.photo.split(":"); pickImage(function (img) { cropDialog(img, function (dataUrl) { var id = E.team[m5[0]][+m5[1]].id, path = "uploads/team/" + id + "-" + Date.now().toString(36) + ".webp"; addFile(path, dataUrl); ensureTop("team.x"); S.team[m5[0]][+m5[1]].photo = path; markDirty(); render(); toast("Photo ready (" + Math.round(FILES[path].size / 1024) + " KB). Press Publish to put it on the website."); }); }); return; }
  });

  // ---------- image tools ----------
  function pickImage(cb) {
    var i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
    i.onchange = function () { var f = i.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { toast("This file is not a picture."); }; im.src = r.result; }; r.readAsDataURL(f); };
    i.click();
  }
  function encode(canvas, maxKB) {
    var q = .9, d; for (var n = 0; n < 8; n++) { d = canvas.toDataURL("image/webp", q); if (d.indexOf("image/webp") < 0) d = canvas.toDataURL("image/jpeg", q); if (d.length * .75 / 1024 <= maxKB) break; q -= .1; if (q < .35) { var c2 = document.createElement("canvas"); c2.width = canvas.width * .85; c2.height = canvas.height * .85; c2.getContext("2d").drawImage(canvas, 0, 0, c2.width, c2.height); canvas = c2; q = .8; } }
    return d;
  }
  function addFile(path, dataUrl) { var b64 = dataUrl.split(",")[1]; FILES[path] = { b64: b64, dataUrl: dataUrl, size: Math.round(b64.length * .75) }; }
  function resizeTo(im, maxW, maxKB) { var s = Math.min(1, maxW / im.width), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return encode(c, maxKB); }
  function cropDialog(im, done) {
    var M = $("#modal"), SZ = 280, zoom = 1, ox = 0, oy = 0, base = Math.max(SZ / im.width, SZ / im.height);
    M.hidden = false; M.innerHTML = '<div class="mbox"><h3 style="margin:0">Position the photo</h3><p class="hint">Drag to move · slider to zoom. The round part is shown on the website.</p><canvas class="crop" id="cv" width="' + SZ + '" height="' + SZ + '"></canvas><input type="range" id="zm" min="1" max="3" step="0.01" value="1"><div class="row" style="margin-top:12px"><button class="btn primary" id="cOk">Use this photo</button><button class="btn ghost" id="cNo">Cancel</button></div></div>';
    var cv = $("#cv"), cx = cv.getContext("2d");
    function clamp() { var w = im.width * base * zoom, h = im.height * base * zoom; ox = Math.min(0, Math.max(SZ - w, ox)); oy = Math.min(0, Math.max(SZ - h, oy)); }
    function draw() { clamp(); cx.clearRect(0, 0, SZ, SZ); cx.drawImage(im, ox, oy, im.width * base * zoom, im.height * base * zoom); cx.save(); cx.fillStyle = "rgba(11,42,74,.45)"; cx.beginPath(); cx.rect(0, 0, SZ, SZ); cx.arc(SZ / 2, SZ / 2, SZ / 2 - 2, 0, 7, true); cx.fill("evenodd"); cx.restore(); }
    ox = (SZ - im.width * base) / 2; oy = (SZ - im.height * base) / 2; draw();
    var drag = null; cv.onpointerdown = function (e) { drag = [e.clientX, e.clientY, ox, oy]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = function (e) { if (!drag) return; ox = drag[2] + e.clientX - drag[0]; oy = drag[3] + e.clientY - drag[1]; draw(); }; cv.onpointerup = function () { drag = null; };
    $("#zm").oninput = function () { var cxm = (SZ / 2 - ox) / (im.width * base * zoom), cym = (SZ / 2 - oy) / (im.height * base * zoom); zoom = +this.value; ox = SZ / 2 - cxm * im.width * base * zoom; oy = SZ / 2 - cym * im.height * base * zoom; draw(); };
    $("#cNo").onclick = function () { M.hidden = true; };
    $("#cOk").onclick = function () {
      var OUT = 400, c = document.createElement("canvas"); c.width = c.height = OUT; var k = OUT / SZ; c.getContext("2d").drawImage(im, ox * k, oy * k, im.width * base * zoom * k, im.height * base * zoom * k);
      M.hidden = true; done(encode(c, 150));
    };
  }

  // ---------- TREATMENTS ----------
  function trCard(t) {
    var b = "treatments.#" + t.id + ".";
    return '<details class="item"><summary style="cursor:pointer;font-weight:700">' + esc(L(t.title)) + (t.show === false ? ' <span class="tag">hidden</span>' : "") + (t.confirm ? ' <span class="tag">confirm: do you offer this?</span>' : "") + '</summary><div style="margin-top:12px">' + CHK("Show this treatment on the website", b + "show") +
      '<div class="grid2">' + BI("Title", b + "title") + BI("Short description", b + "summary", { area: true }) + F("Reference price from (Rs)", b + "price.from", { type: "price" }) + F("Reference price up to (Rs) — optional", b + "price.to", { type: "price" }) + BI("Price note", b + "price.note") + BI("Visits", b + "visits") +
      F("When needed — English (one per line)", b + "when.en", { type: "lines" }) + F("کب ضروری — اردو (ہر سطر میں ایک)", b + "when.ur", { type: "lines", ur: true }) +
      F("Steps — English (one per line)", b + "steps.en", { type: "lines" }) + F("مراحل — اردو (ہر سطر میں ایک)", b + "steps.ur", { type: "lines", ur: true }) +
      F("Aftercare — English (one per line)", b + "aftercare.en", { type: "lines" }) + F("احتیاط — اردو (ہر سطر میں ایک)", b + "aftercare.ur", { type: "lines", ur: true }) + "</div>" +
      '<p class="hint">Keep the number of steps equal in English and Urdu. The built-in animation shows one scene per step (up to ' + ((window.__scenes && window.__scenes[t.anim]) || "5–6") + ").</p></div></details>";
  }
  function VIEWS_TREAT() { return '<div class="card"><h2>Treatments / علاج</h2><p class="hint">Edit the text, the reference price (a range), and show/hide each treatment. Items marked “confirm” are shown only if you tick them after confirming the clinic really offers them. Use the generic wording: results vary, final cost after check-up.</p>' + E.treatments.map(trCard).join("") + "</div>"; }

  // ---------- PRICES ----------
  function VIEWS_PRICES() {
    var g = E.prices;
    return '<div class="card"><h2>Price list / ریٹ لسٹ</h2><p class="hint">Shown on the Services page and the home page. Prices are for reference; the final cost is confirmed after a check-up.</p>' +
      g.map(function (grp, gi) { var b = "prices." + gi + "."; return '<div class="item"><div class="item-h"><strong>' + esc(L(grp.title)) + '</strong><button type="button" class="btn danger sm" data-pg="del:' + gi + '">Delete group</button></div><div class="grid2">' + BI("Group title", b + "title") + "</div><table class=\"t\"><tr><td><small>English</small></td><td><small>اردو</small></td><td><small>Price</small></td><td></td></tr>" +
        grp.rows.map(function (r, ri) { var p = b + "rows." + ri + "."; return "<tr><td>" + inline(p + "0") + '</td><td>' + inline(p + "1", 1) + "</td><td>" + inline(p + "2") + '</td><td><button type="button" class="btn danger sm" data-pg="delrow:' + gi + ":" + ri + '">✕</button></td></tr>'; }).join("") + '</table><button type="button" class="btn ghost sm" data-pg="addrow:' + gi + '">＋ Add a row</button></div>'; }).join("") +
      '<button type="button" class="btn primary" data-pg="add:0">＋ Add a price group</button></div>';
  }
  function inline(p, ur) { return '<input type="text" data-p="' + p + '" data-t="text"' + (ur ? ' class="ur" dir="rtl"' : "") + ' value="' + esc(getP(E, p)) + '">'; }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-pg]"); if (!a) return; var m = a.dataset.pg.split(":"); ensureTop("prices.0");
    if (m[0] === "del" && confirm("Delete this whole group?")) S.prices.splice(+m[1], 1);
    else if (m[0] === "delrow") S.prices[+m[1]].rows.splice(+m[2], 1);
    else if (m[0] === "addrow") S.prices[+m[1]].rows.push(["", "", ""]);
    else if (m[0] === "add") S.prices.push({ title: { en: "New group", ur: "نیا گروپ" }, rows: [["", "", ""]] });
    else return;
    markDirty(); render();
  });

  // ---------- VIDEOS ----------
  var PLAT = { youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook", instagram: "Instagram", mp4: "Video file", link: "Link" };
  function detect(u) { u = (u || "").trim(); if (!u) return ""; if (/youtu/.test(u)) return "youtube"; if (/tiktok\.com/.test(u)) return "tiktok"; if (/facebook\.com|fb\.watch|fb\.com/.test(u)) return "facebook"; if (/instagram\.com/.test(u)) return "instagram"; if (/\.(mp4|webm)(\?|$)/i.test(u)) return "mp4"; return "link"; }
  function VIEWS_VIDEOS() {
    var by = (E.videos && E.videos.byTreatment) || {}, gal = (E.videos && E.videos.gallery) || [];
    return '<div class="card"><h2>Videos / ویڈیوز</h2><div class="warn"><b>Rules:</b> use only videos that <b>you made</b> or that are posted by the clinic’s own accounts. Do not download other people’s TikTok / Instagram / YouTube videos and upload them here — that is copyright-restricted. Paste the <b>link</b> to your own post instead (it is shown with the platform’s official player), or upload your own MP4.</div>' +
      '<p class="hint">Each treatment has a built-in animation. You can replace it with your own video for that treatment. Own MP4: keep it under <b>15 MB</b> and under <b>60 seconds</b> (GitHub refuses files over 100 MB). Tip: record vertically, then compress it with your phone’s “share → smaller size” or a free converter.</p>' +
      E.treatments.map(function (t) {
        var v = by[t.id] || {}, u = v.url || "", d = detect(u), isMp4 = d === "mp4" && u.indexOf("uploads/videos/") === 0;
        return '<div class="item"><div class="item-h"><strong>' + esc(L(t.title)) + '</strong><span class="tag">' + (u ? PLAT[d] : "Built-in animation") + "</span></div>" +
          '<div class="row"><input type="url" style="flex:1;min-width:220px" placeholder="Paste your YouTube / Facebook / Instagram / TikTok link — or leave empty for the built-in animation" data-vid="' + t.id + '" value="' + esc(isMp4 ? "" : u) + '"><button type="button" class="btn ghost sm" data-vup="' + t.id + '">⬆ Upload my own MP4</button>' + (u ? '<button type="button" class="btn danger sm" data-vclear="' + t.id + '">Use built-in animation</button>' : "") + '<button type="button" class="btn ghost sm" data-vtest="' + t.id + '">▶ Test</button></div>' + (isMp4 ? '<p class="hint">Uploaded file: ' + esc(u) + (FILES[u] ? " (" + (FILES[u].size / 1048576).toFixed(1) + " MB, waiting to be published)" : "") + "</p>" : "") + "</div>";
      }).join("") +
      '<h3>Featured TikTok video (your own post) — shown on the home page</h3><div class="grid2">' + F('TikTok video link', 'videos.tiktokFeatured', { kind: 'url', hint: 'https://www.tiktok.com/@bashir.dental.clinic/video/…' }) + '</div><h3>General video gallery (shown on the home page) / عام ویڈیو گیلری</h3>' + gal.map(function (g, i) { var b = "videos.gallery." + i + "."; return '<div class="item"><div class="grid2">' + BI("Title", b + "title") + F("Link or uploaded file", b + "url", { kind: "url" }) + '</div><div class="row"><button type="button" class="btn danger sm" data-gdel="' + i + '">Remove</button><button type="button" class="btn ghost sm" data-gup="' + i + '">⬆ Upload my own MP4</button></div></div>'; }).join("") + '<button type="button" class="btn primary" data-gadd>＋ Add a video</button></div>';
  }
  document.addEventListener("change", function (e) {
    var v = e.target.dataset && e.target.dataset.vid; if (!v) return;
    ensureTop("videos.x"); if (!S.videos.byTreatment) S.videos.byTreatment = {}; var u = e.target.value.trim();
    if (u && !/^https?:\/\//i.test(u)) { toast("The link must start with https://"); return; }
    if (u) S.videos.byTreatment[v] = { url: u }; else delete S.videos.byTreatment[v]; markDirty(); render();
  });
  function pickVideo(cb) {
    var i = document.createElement("input"); i.type = "file"; i.accept = "video/mp4,video/webm";
    i.onchange = function () { var f = i.files[0]; if (!f) return; var mb = f.size / 1048576;
      if (mb > 95) { toast("This file is " + mb.toFixed(0) + " MB — too big (GitHub limit 100 MB). Please compress it first."); return; }
      if (mb > 15 && !confirm("This video is " + mb.toFixed(1) + " MB. Big videos load slowly on mobile data. Continue anyway?")) return;
      var r = new FileReader(); r.onload = function () { var path = "uploads/videos/" + Date.now().toString(36) + (/webm/.test(f.type) ? ".webm" : ".mp4"); var b64 = r.result.split(",")[1]; FILES[path] = { b64: b64, dataUrl: "", size: f.size }; cb(path); }; r.readAsDataURL(f); };
    i.click();
  }
  document.addEventListener("click", function (e) {
    var a;
    if ((a = e.target.closest("[data-vup]"))) { pickVideo(function (p) { ensureTop("videos.x"); S.videos.byTreatment = S.videos.byTreatment || {}; S.videos.byTreatment[a.dataset.vup] = { url: p }; markDirty(); render(); toast("Video added. Press Publish to put it on the website."); }); }
    else if ((a = e.target.closest("[data-vclear]"))) { ensureTop("videos.x"); delete S.videos.byTreatment[a.dataset.vclear]; markDirty(); render(); }
    else if ((a = e.target.closest("[data-vtest]"))) { var id = a.dataset.vtest, u = ((E.videos.byTreatment || {})[id] || {}).url; var fr = FILES[u]; testVideo(id, u, fr); }
    else if (e.target.closest("[data-gadd]")) { ensureTop("videos.x"); S.videos.gallery = S.videos.gallery || []; S.videos.gallery.push({ title: { en: "", ur: "" }, url: "" }); markDirty(); render(); }
    else if ((a = e.target.closest("[data-gdel]"))) { ensureTop("videos.x"); S.videos.gallery.splice(+a.dataset.gdel, 1); markDirty(); render(); }
    else if ((a = e.target.closest("[data-gup]"))) { pickVideo(function (p) { ensureTop("videos.x"); S.videos.gallery[+a.dataset.gup].url = p; markDirty(); render(); }); }
  });
  function testVideo(id, u, fr) {
    if (!u) { toast("Built-in animation — open the Preview and press “Watch how it is done” on the Treatments page."); return; }
    if (/tiktok|instagram|facebook|youtu/.test(u)) { window.open(u, "_blank", "noopener"); return; }
    if (fr) { var M = $("#modal"); M.hidden = false; M.innerHTML = '<div class="mbox"><video controls playsinline style="width:100%" src="data:video/mp4;base64,' + fr.b64 + '"></video><button class="btn ghost" id="cNo" style="margin-top:10px">Close</button></div>'; $("#cNo").onclick = function () { M.hidden = true; M.innerHTML = ""; }; }
  }

  // ---------- HOME & REVIEWS ----------
  var SHOW = [["highlights", "Highlights strip (4 boxes under the top banner)"], ["treatments", "Treatments section"], ["facilities", "“Why choose us” section"], ["videos", "“Watch how it is done” videos"], ["team", "Our dentists / team"], ["comparison", "Comparison cards in treatments"], ["implantsComingSoon", "“Dental implants — coming soon” tile (implants are not offered yet)"], ["reviews", "Patient reviews (only if genuine and with the patient’s permission)"]];
  function VIEWS_HOME() {
    var soc = E.social, hl = E.highlights, rv = E.reviews, fc = E.facilities;
    return '<div class="card"><h2>Show / hide sections / حصے دکھائیں یا چھپائیں</h2><div class="showrow" style="flex-direction:column">' + SHOW.map(function (x) { return CHK(x[1], "show." + x[0]); }).join("") + '</div><p class="hint">Reviews are <b>off</b> until you confirm they are real Google reviews.</p></div>' +
      '<div class="card"><h2>Highlights strip</h2><p class="hint">Only put facts that are true. Do not write “11+ years” or “1000+ patients” unless confirmed.</p>' + hl.map(function (h, i) { var b = "highlights." + i + "."; return '<div class="item"><div class="grid2">' + F("Big text", b + "v") + F("Label (English)", b + "en") + F("لیبل (اردو)", b + "ur", { ur: true }) + '</div><button type="button" class="btn danger sm" data-hl="del:' + i + '">Remove</button></div>'; }).join("") + '<button type="button" class="btn ghost" data-hl="add:0">＋ Add a highlight</button></div>' +
      '<div class="card"><h2>“Why choose us” items</h2>' + fc.map(function (f) { var b = "facilities.#" + f.id + "."; return '<div class="item">' + CHK("Show: " + esc(L(f.title)) + (f.doubt ? "  — ⚠ please confirm this is true" : ""), b + "show") + "</div>"; }).join("") + "</div>" +
      '<div class="card"><h2>Reviews</h2>' + rv.map(function (r, i) { var b = "reviews." + i + "."; return '<div class="item"><div class="grid2">' + F("Name", b + "name") + BI("Review", b + "text", { area: true }) + '</div><button type="button" class="btn danger sm" data-rv="del:' + i + '">Remove</button></div>'; }).join("") + '<button type="button" class="btn ghost" data-rv="add:0">＋ Add a review</button></div>' +
      '<div class="card"><h2>Social links / سوشل لنکس</h2><div class="grid2">' + soc.map(function (s, i) { return F(esc(s.label), "social." + i + ".url", { kind: "url" }); }).join("") + "</div></div>";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-hl],[data-rv]"); if (!a) return; var isH = !!a.dataset.hl, m = (a.dataset.hl || a.dataset.rv).split(":"), top = isH ? "highlights" : "reviews"; ensureTop(top + ".0");
    if (m[0] === "del") S[top].splice(+m[1], 1); else S[top].push(isH ? { v: "", en: "", ur: "" } : { name: "", text: { en: "", ur: "" } }); markDirty(); render();
  });

  // ---------- IMAGES ----------
  var IMGS = [["hero", "Home page main photo", "images/clinic-room.webp"], ["why", "Home page “why patients trust us” photo", "images/consultation.webp"], ["about", "About page photo", "images/clinic-interior.webp"]];
  function VIEWS_IMAGES() {
    return '<div class="card"><h2>Pictures / تصاویر</h2><p class="hint">Replace a stock photo with your own clinic photo. Pictures are shrunk automatically (about 1200 px wide, under 200 KB).</p>' + IMGS.map(function (im) { var cur = (E.images || {})[im[0]]; return '<div class="item"><div class="item-h"><img src="' + esc(cur ? photoSrc(cur) : im[2]) + '" alt="" width="120" style="border-radius:10px"><strong>' + im[1] + "</strong>" + '<button type="button" class="btn ghost sm" data-img="' + im[0] + '">📷 Choose my photo</button>' + (cur ? '<button type="button" class="btn ghost sm" data-imgx="' + im[0] + '">Back to the stock photo</button>' : "") + "</div></div>"; }).join("") + "</div>";
  }
  document.addEventListener("click", function (e) {
    var a;
    if ((a = e.target.closest("[data-img]")) && a.tagName === "BUTTON") { var k = a.dataset.img; pickImage(function (im) { var d = resizeTo(im, 1200, 200), p = "uploads/images/" + k + "-" + Date.now().toString(36) + ".webp"; addFile(p, d); S.images = S.images || {}; S.images[k] = p; markDirty(); render(); toast("Picture ready (" + Math.round(FILES[p].size / 1024) + " KB)."); }); }
    else if ((a = e.target.closest("[data-imgx]"))) { if (S.images) delete S.images[a.dataset.imgx]; markDirty(); render(); }
  });

  // ---------- TEXTS ----------
  function VIEWS_TEXTS() {
    return '<div class="card"><h2>Website texts / عبارتیں</h2><p class="hint">Change any heading or sentence, in English and Urdu. Leave a box unchanged to keep the original. Search below, then edit.</p><input type="text" id="txq" placeholder="Search a word… / لفظ تلاش کریں"><div id="txl" style="margin-top:12px"><p class="hint">Loading the texts of the website pages…</p></div></div>';
  }
  AFTERRENDER.texts = function () {
    function draw() { var q = ($("#txq").value || "").toLowerCase(), n = 0, h = ""; texts.forEach(function (t) { if (n >= 40) return; if (q && (t.en + " " + t.ur + " " + t.k).toLowerCase().indexOf(q) < 0) return; n++; var o = (S.texts || {})[t.k] || {}; h += '<div class="item"><small>' + esc(t.page) + " · " + esc(t.k) + "</small>" + '<label class="f">English<textarea rows="2" data-tx="' + t.k + '" data-l="en" placeholder="' + esc(t.en) + '">' + esc(o.en || "") + '</textarea></label><label class="f">اردو<textarea rows="2" class="ur" dir="rtl" data-tx="' + t.k + '" data-l="ur" placeholder="' + esc(t.ur) + '">' + esc(o.ur || "") + "</textarea></label></div>"; }); $("#txl").innerHTML = h || '<p class="hint">No match.</p>'; if (n >= 40) $("#txl").insertAdjacentHTML("beforeend", '<p class="hint">Showing the first 40 — search to narrow down.</p>'); }
    if (texts) { draw(); } else {
      Promise.all(["index", "treatments", "about", "services", "contact"].map(function (p) { return fetch(p + ".html").then(function (r) { return r.text(); }).then(function (h) { var d = new DOMParser().parseFromString(h, "text/html"), out = []; d.querySelectorAll("[data-i18n]").forEach(function (el) { if (el.tagName !== "SPAN") return; out.push({ k: el.dataset.i18n, en: el.textContent.trim(), ur: (UR[el.dataset.i18n] || "").replace(/<[^>]+>/g, ""), page: p }); }); return out; }).catch(function () { return []; }); })).then(function (all) { var seen = {}; texts = []; all.forEach(function (a) { a.forEach(function (t) { if (!seen[t.k]) { seen[t.k] = 1; texts.push(t); } }); }); if (tab === "texts") draw(); });
    }
    $("#txq").oninput = function () { if (texts) draw(); };
  };
  document.addEventListener("input", function (e) {
    var k = e.target.dataset && e.target.dataset.tx; if (!k) return; S.texts = S.texts || {}; var o = S.texts[k] = S.texts[k] || {}; o[e.target.dataset.l] = e.target.value;
    if (!o.en && !o.ur) delete S.texts[k]; E = effective(); markDirty();
  });

  // ---------- PREVIEW ----------
  function previewDraft() {
    var j = JSON.stringify(cleanSettings());
    Object.keys(FILES).forEach(function (p) { if (FILES[p].dataUrl) j = j.split('"' + p + '"').join(JSON.stringify(FILES[p].dataUrl)); });
    LS.set("bdc_draft", j); return j;
  }
  function openPrev() { $("#prevBox").hidden = false; refreshPrev(); }
  function refreshPrev() { if ($("#prevBox").hidden) return; try { previewDraft(); } catch (e) {} var f = $("#prevFrame"); f.src = $("#prevPage").value + "?preview=1&t=" + Date.now(); }
  function schedulePreview() { clearTimeout(prevT); prevT = setTimeout(function () { if (!$("#prevBox").hidden && tab !== "theme") refreshPrev(); else if (!$("#prevBox").hidden) { try { previewDraft(); } catch (e) {} } }, 700); }
  $("#btnPreview").onclick = openPrev; $("#prevClose").onclick = function () { $("#prevBox").hidden = true; };
  $("#prevPage").onchange = refreshPrev;
  document.querySelectorAll("[name=pv]").forEach(function (r) { r.onchange = function () { $("#prevFrameWrap").className = "prev-frame " + r.value; }; });
  $("#btnPublish").onclick = function () { tab = "publish"; render(); window.scrollTo(0, 0); };

  // ---------- SETTINGS OUTPUT ----------
  function cleanSettings() {
    var o = clone(S);
    if (o.texts) Object.keys(o.texts).forEach(function (k) { var t = o.texts[k]; if (!t || (!t.en && !t.ur)) delete o.texts[k]; });
    if (o.images) Object.keys(o.images).forEach(function (k) { if (!o.images[k]) delete o.images[k]; });
    ["texts", "images", "treatments", "facilities"].forEach(function (k) { if (o[k] && (Array.isArray(o[k]) ? !o[k].length : !Object.keys(o[k]).length)) delete o[k]; });
    return o;
  }
  function validate(o) { var p = []; if (o.theme) ["primary", "secondary", "accent", "bg", "text"].forEach(function (k) { if (o.theme[k] && !/^#[0-9a-f]{6}$/i.test(o.theme[k])) p.push("Colour " + k + " is not valid."); }); return p; }

  // ---------- PUBLISH ----------
  function cfg() { return { repo: LS.get("bdc_repo") || "Bashirdentalclinic/bashir-dental-clinic", branch: LS.get("bdc_branch") || "main", api: LS.get("bdc_api") || "https://api.github.com" }; }
  function token() { return sessionStorage.getItem("bdc_gh_token") || LS.get("bdc_gh_token") || ""; }
  function VIEWS_PUBLISH() {
    var c = cfg(), pend = Object.keys(FILES), tk = token();
    return FBCARD() + '<div class="card"><h2>Publish with a GitHub token (alternative) / گٹ ہب ٹوکن سے</h2>' +
      '<p class="hint">Publishing saves your changes into the website’s files on GitHub. The live website updates by itself after about <b>1–2 minutes</b>. Before publishing, press <b>Preview</b> to check how it looks.</p>' +
      '<div class="grid2"><label class="f">GitHub access token <small>(see the Urdu guide: docs/SETTINGS_GUIDE_UR.md)</small><input type="password" id="tk" autocomplete="off" value="' + esc(tk) + '" placeholder="github_pat_…"></label>' +
      '<label class="f">Repository<input type="text" id="repo" value="' + esc(c.repo) + '"></label><label class="f">Branch<input type="text" id="branch" value="' + esc(c.branch) + '"></label></div>' +
      '<label class="chk" style="margin:10px 0"><input type="checkbox" id="remember"' + (LS.get("bdc_gh_token") ? " checked" : "") + '> Remember the token on this device (leave unticked on a shared computer)</label>' +
      '<div class="warn">🔒 The token stays <b>only in this browser</b>. It is never saved in the website files. Anyone who has the token can change the website, so never share it, and delete it from GitHub if the phone/computer is lost.</div>' +
      '<p>Waiting to upload: <b>' + pend.length + '</b> picture/video file(s), plus the settings file.</p><div class="row"><button type="button" class="btn primary" id="doPub">🚀 Publish now</button><button type="button" class="btn ghost" id="forget">Forget token</button></div><div id="pubOut"></div></div>' +
      '<div class="card"><h2>Backup, restore, reset / بیک اپ</h2><div class="row"><button type="button" class="btn ghost" id="dl">⬇ Download settings backup</button><button type="button" class="btn ghost" id="rs">⬆ Restore from a backup file</button><button type="button" class="btn ghost" id="reload">↻ Discard unsaved changes (reload live settings)</button><button type="button" class="btn danger" id="reset">Reset everything to the original design</button></div><p class="hint">No token? You can still press “Download settings backup” — send that file to whoever manages the website and they can upload it as <code>settings.json</code>.</p></div>';
  }
  function b64utf8(s) { var b = new TextEncoder().encode(s), bin = ""; for (var i = 0; i < b.length; i += 8192) bin += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(bin); }
  document.addEventListener("click", function (e) {
    var id = e.target.id; if (!id) return;
    if (id === "dl") { var blob = new Blob([JSON.stringify(cleanSettings(), null, 1)], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "settings-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); }
    if (id === "rs") { var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = function () { var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (!isObj(o)) throw 0; var p = validate(o); if (p.length) { toast(p[0]); return; } S = o; markDirty(); render(); toast("Backup restored — check it, then Publish."); } catch (x) { toast("This is not a valid settings file."); } }; r.readAsText(i.files[0]); }; i.click(); }
    if (id === "reset" && confirm("Reset ALL settings to the original design? (Press Publish afterwards to make it live.)")) { S = {}; FILES = {}; markDirty(); render(); toast("Reset. Press Publish to make it live."); }
    if (id === "reload") { loadLive().then(function () { dirty = false; $("#dirty").hidden = true; LS.del("bdc_draft_admin"); render(); toast("Live settings loaded."); }); }
    if (id === "forget") { LS.del("bdc_gh_token"); sessionStorage.removeItem("bdc_gh_token"); $("#tk").value = ""; toast("Token removed from this browser."); }
    if (id === "doPub") publish();
  });
  function out(msg, cls) { var o = $("#pubOut"); if (o) o.innerHTML += '<div class="' + (cls || "log") + '">' + esc(msg) + "</div>"; }
  function gh(method, path, body) {
    var c = cfg(), url = c.api + "/repos/" + c.repo + "/contents/" + path.split("/").map(encodeURIComponent).join("/") + (method === "GET" ? "?ref=" + encodeURIComponent(c.branch) : "");
    return fetch(url, { method: method, headers: { Authorization: "Bearer " + token(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; }); });
  }
  function putFile(path, b64, msg, tries) {
    return gh("GET", path).then(function (g) {
      if (g.status === 401) throw new Error("401");
      var sha = g.status === 200 ? g.json.sha : undefined, body = { message: msg, content: b64, branch: cfg().branch }; if (sha) body.sha = sha;
      return gh("PUT", path, body).then(function (p) { if (p.status === 409 && (tries || 0) < 2) return putFile(path, b64, msg, (tries || 0) + 1); if (p.status >= 300) { var er = new Error(String(p.status)); er.detail = p.json && p.json.message; throw er; } return p.json; });
    });
  }
  function friendly(er) {
    var c = er.message;
    if (c === "401") return "GitHub did not accept the token (wrong, expired or revoked). Make a new token and paste it again.";
    if (c === "403") return "The token is not allowed to change this repository (needs “Contents: Read and write”), or GitHub is limiting requests. " + (er.detail || "");
    if (c === "404") return "Repository or branch not found, or the token cannot see it. Check the repository name and branch. " + (er.detail || "");
    if (c === "422") return "GitHub refused the file: " + (er.detail || "invalid request");
    if (/Failed to fetch|NetworkError|Load failed/.test(c)) return "No internet connection to GitHub. Try again.";
    return "Problem: " + c + " " + (er.detail || "");
  }
  function publish() {
    var tk = $("#tk").value.trim(), repo = $("#repo").value.trim(), br = $("#branch").value.trim(); $("#pubOut").innerHTML = "";
    if (!tk) { out("Please paste your GitHub token first (see the guide).", "err"); return; }
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { out("Repository must look like owner/name.", "err"); return; }
    var probs = validate(S); if (probs.length) { out(probs.join(" "), "err"); return; }
    LS.set("bdc_repo", repo); LS.set("bdc_branch", br || "main");
    if ($("#remember").checked) { LS.set("bdc_gh_token", tk); sessionStorage.removeItem("bdc_gh_token"); } else { LS.del("bdc_gh_token"); sessionStorage.setItem("bdc_gh_token", tk); }
    var btn = $("#doPub"); btn.disabled = true; var paths = Object.keys(FILES), used = JSON.stringify(cleanSettings());
    var sendPaths = paths.filter(function (p) { return used.indexOf('"' + p + '"') >= 0; });
    out("Publishing " + sendPaths.length + " file(s) and settings.json to " + repo + "@" + (br || "main") + " …");
    var chain = Promise.resolve();
    sendPaths.forEach(function (p) { chain = chain.then(function () { out("Uploading " + p + " (" + Math.round(FILES[p].size / 1024) + " KB)…"); return putFile(p, FILES[p].b64, "Website settings: upload " + p); }); });
    chain.then(function () { out("Saving settings.json…"); return putFile("settings.json", b64utf8(JSON.stringify(cleanSettings(), null, 1) + "\n"), "Website settings update"); })
      .then(function () { out("✓ Done. The website will show the changes in about 1–2 minutes (refresh the page then).", "ok"); sendPaths.forEach(function (p) { delete FILES[p]; }); dirty = false; $("#dirty").hidden = true; LS.del("bdc_draft_admin"); LS.del("bdc_files_admin"); LS.del("bdc_draft"); toast("Published ✓"); })
      .catch(function (er) { out("✗ " + friendly(er), "err"); }).then(function () { btn.disabled = false; });
  }

  // ---------- DESIGN (complete looks, layout, section order) ----------
  var DESIGNS = window.CLINIC_DESIGNS || {}, SECS = window.CLINIC_SECTIONS || {};
  function curLayout() { return Object.assign({}, DEF.layout, E.layout || {}); }
  function applyDesign(k) {
    var d = DESIGNS[k]; if (!d) return; ensureTop("layout.x"); ensureTop("theme.x");
    var base = curLayout(); S.layout = Object.assign({}, base, d.layout, { design: k, order: base.order, hidden: base.hidden });
    if (d.theme === "poster") S.theme = Object.assign({ preset: "poster" }, THEMES.poster); else S.theme = Object.assign({ preset: k }, THEMES.poster, d.colors, d.dark ? { dark: true } : {});
    delete S.theme.label; markDirty(); render();
  }
  function VIEWS_DESIGN() {
    var Y = curLayout(), ord = Y.order.slice(); Object.keys(SECS).forEach(function (k) { if (ord.indexOf(k) < 0) ord.push(k); });
    var sel = function (id, p, opts, cur) { return '<label class="f">' + id + '<select data-p="layout.' + p + '" data-t="text" data-after="design">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>"; };
    return '<div class="card"><h2>Website design / ویب سائٹ کا ڈیزائن</h2><p class="hint">Each design changes colours, fonts, corners, cards, header and the top (hero) layout together. Click one — the preview updates. Pressing <b>Reset</b> returns to the clinic’s blue-and-white poster look.</p><div class="themes">' +
      Object.keys(DESIGNS).map(function (k) { var d = DESIGNS[k], c = d.colors || THEMES.poster; return '<button type="button" class="theme' + ((Y.design || "classic") === k ? " on" : "") + '" data-design="' + k + '"><div class="sw"><i style="background:' + c.primary + '"></i><i style="background:' + c.secondary + '"></i><i style="background:' + c.accent + '"></i><i style="background:' + c.bg + ';border:1px solid #ccc"></i></div><b>' + esc(d.label.en) + '</b><small class="ur">' + esc(d.label.ur) + "</small></button>"; }).join("") + '</div>' +
      '<div class="row" style="margin-top:10px"><button type="button" class="btn ghost" id="designReset">↺ Reset to default design</button><button type="button" class="btn ghost" data-openprev>👁 Live preview</button></div><div id="designContrast"></div></div>' +
      '<div class="card"><h2>Fine-tune / باریک تبدیلیاں</h2><div class="grid2">' +
      sel("Top (hero) layout", "hero", [["split", "Split: text + photo"], ["center", "Centered text"], ["image", "Full photo background"]], Y.hero) + sel("Header style", "header", [["light", "Light"], ["dark", "Dark"]], Y.header) + sel("Card style", "cards", [["soft", "Soft shadow"], ["outline", "Outlined"], ["flat", "Flat tint"]], Y.cards) +
      sel("English font", "fontEn", Object.keys(window.CLINIC_FONTS || {}).map(function (f) { return [f, f]; }), Y.fontEn) + sel("Urdu font", "fontUr", Object.keys(window.CLINIC_FONTS_UR || {}).map(function (f) { return [f, f]; }), Y.fontUr) +
      '<label class="f">Corner roundness: <b id="radV">' + Y.radius + 'px</b><input type="range" min="0" max="36" step="2" value="' + Y.radius + '" data-p="layout.radius" data-t="num" data-after="design"></label></div></div>' +
      '<div class="card"><h2>Home page sections: order and visibility / ترتیب</h2><p class="hint">Drag a row (or use ↑ ↓) to change the order. Untick to hide a section.</p><div id="secList">' +
      ord.map(function (k, i) { return '<div class="item sec" draggable="true" data-sec="' + k + '"><span aria-hidden="true">⠿</span> <label class="chk" style="flex:1"><input type="checkbox" data-secvis="' + k + '"' + (!(Y.hidden || {})[k] ? " checked" : "") + "> " + esc(SECS[k] || k) + '</label><button type="button" class="btn ghost sm" data-secmv="' + k + ':-1" aria-label="Up">↑</button><button type="button" class="btn ghost sm" data-secmv="' + k + ':1" aria-label="Down">↓</button></div>'; }).join("") + "</div></div>";
  }
  AFTER.design = function (el) { var r = $("#radV"); if (r) r.textContent = (curLayout().radius) + "px"; ensureTop("layout.x"); postTheme(); };
  AFTERRENDER.design = function () { postTheme(); var Y = curLayout(), t = effective().theme, m = []; if (ratio(t.primary, "#FFFFFF") < 4.5) m.push("Main colour is light for white text."); if (ratio(t.text, t.bg) < 4.5) m.push("Text/background contrast is low."); var b = $("#designContrast"); if (b) b.innerHTML = m.length ? '<div class="warn">⚠ ' + m.join(" ") + "</div>" : '<div class="ok">✓ Colours are easy to read.</div>';
    var L2 = $("#secList"); if (!L2) return; var dragK = null; L2.addEventListener("dragstart", function (e) { var r = e.target.closest("[data-sec]"); if (r) { dragK = r.dataset.sec; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", dragK); } catch (x) {} } });
    L2.addEventListener("dragover", function (e) { e.preventDefault(); }); L2.addEventListener("drop", function (e) { e.preventDefault(); var r = e.target.closest("[data-sec]"); if (r && dragK && r.dataset.sec !== dragK) moveSec(dragK, null, r.dataset.sec); dragK = null; }); };
  function secOrder() { var Y = curLayout(), ord = Y.order.slice(); Object.keys(SECS).forEach(function (k) { if (ord.indexOf(k) < 0) ord.push(k); }); return ord; }
  function moveSec(k, d, before) { var ord = secOrder(), i = ord.indexOf(k); ord.splice(i, 1); if (before) ord.splice(ord.indexOf(before), 0, k); else ord.splice(Math.max(0, Math.min(ord.length, i + d)), 0, k); ensureTop("layout.x"); S.layout = Object.assign({}, curLayout(), { order: ord }); markDirty(); render(); }
  document.addEventListener("click", function (e) {
    var d = e.target.closest("[data-design]"); if (d) { applyDesign(d.dataset.design); return; }
    if (e.target.id === "designReset") { delete S.layout; S.theme = Object.assign({ preset: "poster" }, THEMES.poster); delete S.theme.label; markDirty(); render(); toast("Default design restored."); return; }
    var m = e.target.closest("[data-secmv]"); if (m) { var a = m.dataset.secmv.split(":"); moveSec(a[0], +a[1]); }
  });
  document.addEventListener("change", function (e) { var v = e.target.dataset && e.target.dataset.secvis; if (!v) return; ensureTop("layout.x"); var Y = curLayout(), h = Object.assign({}, Y.hidden || {}); if (e.target.checked) delete h[v]; else h[v] = true; S.layout = Object.assign({}, Y, { hidden: h }); markDirty(); postTheme(); });

  // ---------- SITE EXTRAS: notice, emergency, closures, payments, switches, staff-login location ----------
  function VIEWS_SITE() {
    var n = E.notice, em = E.emergency, pay = E.payments, f = E.features, sl = E.staffLogin, cl = E.closures || [];
    return '<div class="card"><h2>Notice bar / نوٹس بار</h2><p class="hint">A thin bar at the very top of every page — for holidays, timing changes, announcements.</p>' + CHK("Show the notice bar", "notice.on") + '<div class="grid2">' + BI("Message", "notice.text") + F("Link (optional)", "notice.link", { kind: "url" }) + '<label class="f">Style<select data-p="notice.tone" data-t="text"><option value="info"' + (n.tone === "info" ? " selected" : "") + '>Information (blue)</option><option value="warn"' + (n.tone === "warn" ? " selected" : "") + ">Warning (amber)</option></select></label></div></div>" +
      '<div class="card"><h2>Holidays and leave / چھٹیاں</h2><p class="hint">Closed days (Eid, leave, travel). The notice shows automatically from 7 days before until the last day. Dates are Pakistan time.</p>' + cl.map(function (c, i) { var b = "closures." + i + "."; return '<div class="item"><div class="grid2">' + F("First closed day", b + "from", { kind: "date" }) + F("Last closed day", b + "to", { kind: "date" }) + BI("Message", b + "note") + '</div><button type="button" class="btn danger sm" data-cl="del:' + i + '">Remove</button></div>'; }).join("") + '<button type="button" class="btn ghost" data-cl="add">+ Add a closure</button></div>' +
      '<div class="card"><h2>Emergency strip / ایمرجنسی</h2>' + CHK("Show the red “dental emergency — call now” strip", "emergency.banner") + '<div class="grid2">' + BI("Text", "emergency.text") + "</div></div>" +
      '<div class="card"><h2>Payments / ادائیگی</h2><p class="hint">Only list what the clinic really accepts (cash, JazzCash, Easypaisa, card …). Hidden until you switch it on.</p>' + CHK("Show payment information in the footer", "payments.show") + '<div class="grid2">' + BI("Text", "payments.text", { area: true }) + "</div></div>" +
      '<div class="card"><h2>Extras on/off / اضافی سہولتیں</h2><div class="showrow" style="flex-direction:column">' + [["quickActions", "Floating quick actions"], ["backToTop", "Back-to-top button"], ["a11yToolbar", "Text-size / accessibility button"], ["share", "Share buttons (footer)"], ["counters", "Animated numbers"], ["finder", "“What is bothering you?” finder (home page)"]].map(function (x) { return CHK(x[1], "features." + x[0]); }).join("") + "</div></div>" +
      '<div class="card"><h2>Staff-login location check / لاگ اِن لوکیشن</h2><p class="hint">When ON, signing in from the clinic (within the radius) is direct; from elsewhere an extra e-mail-link step is required first. <b>Honest note:</b> a browser location can be faked, so this is only an extra layer — the real protection is the Firebase account check.</p>' + CHK("Use the location check", "staffLogin.geofence") + '<div class="grid2">' + F("Radius (metres)", "staffLogin.radiusM", { type: "num" }) + F("Latitude", "staffLogin.lat", { type: "num" }) + F("Longitude", "staffLogin.lng", { type: "num" }) + F("Ignore GPS worse than (metres)", "staffLogin.maxAccuracyM", { type: "num" }) + "</div></div>";
  }
  document.addEventListener("click", function (e) { var c = e.target.closest("[data-cl]"); if (!c) return; ensureTop("closures.0"); if (!Array.isArray(S.closures)) S.closures = []; var m = c.dataset.cl.split(":"); if (m[0] === "del") S.closures.splice(+m[1], 1); else S.closures.push({ from: "", to: "", note: { en: "", ur: "" } }); markDirty(); render(); });

  // ---------- ESTIMATOR catalogue ----------
  function VIEWS_EST() {
    var Es = E.estimator;
    return '<div class="card"><h2>Estimate tool / تخمینہ ٹول</h2><p class="hint">The patient-facing “Build your own estimate” page. Prices are <b>reference ranges</b>. “Open price” means “from” (the final cost can be higher).</p>' + CHK("Show the estimate tool", "estimator.on") + '<div class="grid2">' + BI("Disclaimer shown on the page and PDF", "estimator.disclaimer", { area: true }) + "</div></div>" +
      '<div class="card"><h2>Treatments in the estimator</h2>' + Es.items.map(function (it, i) { var b = "estimator.items." + i + "."; return '<div class="item"><div class="grid2">' + BI("Name", b + "name") + BI("Unit", b + "unit") + F("Lowest price (Rs)", b + "min", { type: "num" }) + F("Highest price (Rs)", b + "max", { type: "num" }) + '<label class="f">How it is counted<select data-p="' + b + 'mode" data-t="text"><option value="tooth"' + (it.mode === "tooth" ? " selected" : "") + '>Per tooth (tooth chart)</option><option value="flat"' + (it.mode === "flat" ? " selected" : "") + ">Quantity (stepper)</option></select></label></div>" + CHK("Open price (“or more”)", b + "open") + CHK("Visible to patients", b + "visible") + '<button type="button" class="btn danger sm" data-es="del:' + i + '">Remove</button></div>'; }).join("") + '<button type="button" class="btn ghost" data-es="add">+ Add a treatment</button></div>';
  }
  document.addEventListener("click", function (e) { var c = e.target.closest("[data-es]"); if (!c) return; ensureTop("estimator.x"); var m = c.dataset.es.split(":"); if (m[0] === "del") S.estimator.items.splice(+m[1], 1); else S.estimator.items.push({ id: "x" + Date.now().toString(36), name: { en: "New treatment", ur: "نیا علاج" }, unit: { en: "each", ur: "فی عدد" }, mode: "flat", min: 0, max: 0, visible: true }); markDirty(); render(); });

  // ---------- STAFF LOGIN (Firebase): gate, logout, idle timeout, save to website ----------
  var FBD = null, FBUSER = null, IDLE_MS = window.BDC_IDLE_MS || 30 * 60 * 1000, idleT;
  function FB_ON() { return window.BDC_FB && BDC_FB.configured(); }
  var leaving = false;
  function toLogin(q) { if (leaving) return; leaving = true; location.replace("login.html" + (q || "")); }
  function resetIdle() { clearTimeout(idleT); if (!FBUSER) return; idleT = setTimeout(function () { FBD.signOut().then(function () { toLogin("?next=admin.html&timeout=1"); }); }, IDLE_MS); }
  ["click", "keydown", "mousemove", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { if (FBUSER) resetIdle(); }, { passive: true }); });
  function gate() {
    if (!FB_ON()) { var b = document.createElement("div"); b.className = "warn"; b.style.margin = "8px 16px"; b.innerHTML = "ℹ Staff login (Firebase) is not set up yet — saving works with the GitHub token (Publish tab). To enable staff login see <code>docs/SETUP_FIREBASE_UR.md</code>."; document.body.insertBefore(b, document.querySelector(".layout")); return Promise.resolve(true); }
    document.body.classList.add("gated"); var wall = document.createElement("div"); wall.id = "authWall"; wall.style.cssText = "position:fixed;inset:0;background:#0B2A4A;color:#fff;display:grid;place-items:center;z-index:3000;font-family:system-ui"; wall.textContent = "Checking sign-in…"; document.body.appendChild(wall);
    return BDC_FB.init().then(function (d) { FBD = d; return new Promise(function (ok) { var done = false; d.onAuth(function (u) { if (done && u) return; if (!done) { done = true; if (!u || !BDC_FB.allowed(u)) { toLogin("?next=admin.html"); return; } FBUSER = u; wall.remove(); var a = $(".ah-actions"); a.insertAdjacentHTML("afterbegin", '<span class="who" id="who">' + esc(u.email) + '</span><button class="btn ghost" id="btnLogout">Sign out</button>'); resetIdle(); ok(true); } else if (!u) { toLogin("?next=admin.html"); } }); }); }).catch(function (e) { wall.textContent = "Could not start sign-in: " + (e && e.message) + ". " ; var a = document.createElement("a"); a.href = "login.html"; a.style.color = "#fff"; a.textContent = "Go to the login page"; wall.appendChild(a); return new Promise(function () {}); });
  }
  document.addEventListener("click", function (e) { if (e.target.id === "btnLogout") FBD.signOut().then(function () { toLogin(""); }); if (e.target.id === "doFb") fbSave(); });
  function fbSave() {
    var o = $("#fbOut"); o.innerHTML = ""; var log = function (m, c) { o.innerHTML += '<div class="' + (c || "log") + '">' + esc(m) + "</div>"; };
    if (!FBUSER) { log("Sign in first (staff login).", "err"); return; } var probs = validate(S); if (probs.length) { log(probs.join(" "), "err"); return; }
    var btn = $("#doFb"), used = JSON.stringify(cleanSettings()); btn.disabled = true; var paths = Object.keys(FILES).filter(function (p) { return used.indexOf('"' + p + '"') >= 0; }), chain = Promise.resolve();
    paths.forEach(function (p) { chain = chain.then(function () { var du = FILES[p].dataUrl; if (!du || du.length > 700000) { log("✗ " + p + " is too large for the free store (limit ≈ 500 KB). Make the picture smaller.", "err"); throw new Error("big"); } log("Saving picture " + p + "…"); return FBD.saveImage(p, du); }); });
    chain.then(function () { log("Saving settings…"); return FBD.saveContent(cleanSettings(), FBUSER.email); }).then(function () { log("✓ Saved. Visitors see the change as soon as they reload the page (no waiting).", "ok"); paths.forEach(function (p) { delete FILES[p]; }); dirty = false; $("#dirty").hidden = true; LS.del("bdc_draft_admin"); })
      .catch(function (er) { if (er.message !== "big") log("✗ " + (/permission/i.test(er.message || "") ? "Firebase refused the save (not signed in as the clinic account, or the rules are not published)." : er.message), "err"); }).then(function () { btn.disabled = false; });
  }
  function FBCARD() { return '<div class="card"><h2>Save with staff login (recommended) / سٹاف لاگ اِن سے محفوظ کریں</h2>' + (FB_ON() ? '<p class="hint">Saves straight to the website through your signed-in clinic account — no GitHub token needed and visitors see it immediately. Signed in as <b>' + esc(FBUSER ? FBUSER.email : "—") + '</b>.</p><div class="row"><button type="button" class="btn primary" id="doFb">💾 Save to website now</button></div><div id="fbOut"></div>' : '<p class="hint">Not set up yet. Follow <code>docs/SETUP_FIREBASE_UR.md</code> (free, about 15 minutes). Until then use the GitHub-token method below.</p>') + "</div>"; }

  // ---------- PATIENT UPLOADS (login required; photos / X-ray / PDF kept a few days, then deleted) ----------
  var UP = { cases: [], loaded: false, quota: 1073741824, view: null };
  function b64blob(b64, type) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return { u8: u, blob: new Blob([u], { type: type }) }; }
  function dl(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function left(ms) { var d = ms - Date.now(); if (d <= 0) return { t: "expired — deleting", red: true }; var h = d / 36e5; if (h < 24) return { t: "Deletes in " + Math.max(1, Math.ceil(h)) + " hour(s)", red: true }; return { t: "Deletes in " + Math.floor(h / 24) + " day(s) " + Math.round(h % 24) + " h", red: false }; }
  function fmtKB(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.round(n / 1024) + " KB"; }
  function VIEWS_UPLOADS() {
    if (!FB_ON() || !FBD) return '<div class="card"><h2>Patient uploads / مریضوں کی تصاویر</h2><p class="hint">Needs the staff login (Firebase). See <code>docs/SETUP_FIREBASE_UR.md</code>.</p></div>';
    return '<div class="card"><h2>Patient uploads / مریضوں کی تصاویر</h2><p class="hint">Photos, X-ray images and PDFs sent by patients from the estimate page and the contact page. <b>Only you can see them (signed in).</b> They are deleted automatically after the days set below — <b>download what you need first</b>.</p>' +
      '<div class="grid2">' + CHK("Patients can upload (needs Publish to take effect)", "uploads.on") + F("Keep uploads for (days, 1–7)", "uploads.retentionDays", { type: "num" }) + '</div><div id="upMeter"></div><div class="row"><button type="button" class="btn ghost" id="upReload">↻ Refresh</button><button type="button" class="btn ghost" id="upAll">⬇ Download everything (ZIP)</button></div>' +
      '<div class="row" style="margin-top:8px"><label class="f" style="margin:0">Emergency: delete all older than <input type="number" id="upOldD" value="3" min="0" max="7" style="width:70px"> day(s)</label><button type="button" class="btn danger" id="upOld">Delete older</button></div></div><div id="upList"><p class="hint">Loading…</p></div>';
  }
  function upMeter() {
    var used = UP.cases.reduce(function (a, c) { return a + (c.bytes || 0); }, 0) * 1.37, pct = used / UP.quota * 100, cls = pct >= 95 ? "err" : pct >= 80 ? "warn" : pct >= 50 ? "warn" : "ok";
    var m = $("#upMeter"); if (m) m.innerHTML = '<div class="' + cls + '" style="margin:8px 0">Storage used by uploads: <b>' + fmtKB(used) + "</b> of the free <b>1 GiB</b> (" + pct.toFixed(1) + "%). " + (pct >= 95 ? "⚠ Almost full — delete old cases now." : pct >= 80 ? "⚠ Over 80% — delete old cases." : pct >= 50 ? "Over 50% — keep an eye on it." : "OK.") + ' <small>Counts only these uploads; the free quota is shared with everything else in this Firebase project (and with the app if it uses the same project — use a separate project).</small></div><div style="height:8px;background:#e3edf6;border-radius:6px"><div style="height:8px;border-radius:6px;width:' + Math.min(100, pct) + "%;background:" + (pct >= 80 ? "#B3261E" : pct >= 50 ? "#E6A100" : "#1FA855") + '"></div></div>';
  }
  function upList() {
    var l = $("#upList"); if (!l) { badge(); return; } var cs = UP.cases.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    l.innerHTML = cs.length ? cs.map(function (c) { var lf = left(c.expireAt); return '<div class="card up-case" data-code="' + esc(c.code) + '"><div class="row" style="justify-content:space-between"><b dir="ltr">' + esc(c.code) + "</b><span>" + new Date(c.createdAt).toLocaleString() + '</span></div><div>' + esc(c.name || "(no name)") + (c.phone ? " · " + esc(c.phone) : "") + (c.age ? " · " + esc(c.age) + "y" : "") + "</div><p>" + esc((c.problem || "").slice(0, 200)) + "</p><div class=\"row\"><span>" + c.nFiles + " file(s), " + fmtKB(c.bytes || 0) + '</span><span class="' + (lf.red ? "err" : "log") + '" style="padding:2px 8px">' + lf.t + "</span>" + (c.reviewed ? '<span class="ok" style="padding:2px 8px">✓ reviewed</span>' : "") + (c.savedToFile ? '<span class="ok" style="padding:2px 8px">✓ saved to patient file</span>' : "") + '</div><div class="row" style="margin-top:8px"><button type="button" class="btn primary sm" data-upview="' + esc(c.code) + '">👁 Open</button><button type="button" class="btn ghost sm" data-upzip="' + esc(c.code) + '">⬇ ZIP</button><button type="button" class="btn ghost sm" data-uprev="' + esc(c.code) + '">' + (c.reviewed ? "Mark unreviewed" : "Mark reviewed") + '</button><label class="chk"><input type="checkbox" data-upsaved="' + esc(c.code) + '"' + (c.savedToFile ? " checked" : "") + '> Saved to patient file</label><button type="button" class="btn danger sm" data-updel="' + esc(c.code) + '">🗑 Delete</button></div></div>'; }).join("") : '<p class="hint">No uploads right now.</p>';
    upMeter(); badge();
  }
  function badge() { var n = UP.cases.length; TABS.forEach(function (t) { if (t[0] === "uploads") t[1] = "📷 Patient uploads" + (n ? " (" + n + ")" : "") + " / مریضوں کی تصاویر"; }); drawTabs(); }
  function upLoad(sweep) { if (!FBD || !FBUSER) return Promise.resolve(); return (sweep ? FBD.sweepExpired().catch(function () { return 0; }) : Promise.resolve(0)).then(function () { return FBD.listCases(); }).then(function (l) { UP.cases = l; UP.loaded = true; upList(); }).catch(function (e) { var x = $("#upList"); if (x) x.innerHTML = '<div class="err">Could not load uploads: ' + esc(e.message || e) + "</div>"; }); }
  AFTERRENDER.uploads = function () { upLoad(true); };
  function caseInfoTxt(c) { return ["Reference: " + c.code, "Created: " + new Date(c.createdAt).toISOString(), "Name: " + (c.name || ""), "WhatsApp: " + (c.phone || ""), "Age: " + (c.age || ""), "Problem: " + (c.problem || ""), "Note: " + (c.note || ""), "", c.estimate || ""].join("\n"); }
  function caseZipEntries(c, files, folder) { var enc = new TextEncoder(), out = [{ name: folder + "info.txt", data: enc.encode(caseInfoTxt(c)) }]; files.forEach(function (f, i) { out.push({ name: folder + (i + 1) + "_" + f.name.replace(/[^\w.\- ]/g, "_"), data: b64blob(f.data, f.type).u8 }); }); return out; }
  function openCase(code) {
    var c = UP.cases.filter(function (x) { return x.code === code; })[0], M = $("#modal"); M.hidden = false; M.innerHTML = '<div class="mbox" style="max-width:900px;width:96vw"><h3 style="margin:0" dir="ltr">' + esc(code) + '</h3><p>' + esc(c.name || "") + " " + esc(c.phone || "") + " — " + esc(c.problem || "") + '</p><div id="upThumbs" class="row">Loading…</div><div id="upMain" style="overflow:auto;max-height:55vh;background:#111;border-radius:10px;text-align:center"></div><div class="row"><label>Zoom <input type="range" id="upZoom" min="50" max="400" value="100"></label><button type="button" class="btn ghost sm" id="upDlOne">⬇ This file</button><button type="button" class="btn ghost sm" id="upDlAll">⬇ All files (ZIP)</button></div><label class="f">Internal note (never shown to the patient)<textarea id="upNote" maxlength="2000">' + esc(c.note || "") + '</textarea></label><div class="row"><button type="button" class="btn primary" id="upNoteSave">Save note</button><button type="button" class="btn ghost" id="upClose">Close</button></div></div>';
    $("#upClose").onclick = function () { M.hidden = true; M.innerHTML = ""; };
    $("#upNoteSave").onclick = function () { FBD.updateCase(code, { note: $("#upNote").value }).then(function () { c.note = $("#upNote").value; toast("Note saved."); }); };
    FBD.getFiles(code).then(function (files) { UP.view = { code: code, files: files, i: 0 }; $("#upThumbs").innerHTML = files.map(function (f, i) { var u = f.type === "application/pdf" ? null : URL.createObjectURL(b64blob(f.data, f.type).blob); return '<button type="button" class="btn ghost sm" data-upth="' + i + '" style="padding:2px">' + (u ? '<img src="' + u + '" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:6px">' : "PDF") + "</button>"; }).join(""); showFile(0);
      $("#upDlAll").onclick = function () { dl(BDC_ZIP.build(caseZipEntries(c, files, "")), code + ".zip"); FBD.updateCase(code, { savedToFile: true }).then(function () { c.savedToFile = true; upList(); }); }; });
  }
  function showFile(i) { var V = UP.view, f = V.files[i], box = $("#upMain"); if (!f) return; V.i = i; var b = b64blob(f.data, f.type), url = URL.createObjectURL(b.blob); if (f.type === "application/pdf") box.innerHTML = '<a class="btn primary" style="margin:20px" target="_blank" rel="noopener" href="' + url + '">Open PDF: ' + esc(f.name) + "</a>"; else { box.innerHTML = '<img id="upImg" src="' + url + '" alt="' + esc(f.name) + '" style="max-width:none;width:100%;transform-origin:top left">'; $("#upZoom").value = 100; } }
  document.addEventListener("input", function (e) { if (e.target.id === "upZoom") { var im = $("#upImg"); if (im) im.style.width = e.target.value + "%"; } });
  document.addEventListener("change", function (e) { var c = e.target.dataset && e.target.dataset.upsaved; if (!c) return; FBD.updateCase(c, { savedToFile: e.target.checked }).then(function () { UP.cases.forEach(function (x) { if (x.code === c) x.savedToFile = e.target.checked; }); upList(); }); });
  document.addEventListener("click", function (e) {
    var t = e.target, g = function (k) { var b = t.closest("[data-" + k + "]"); return b && b.dataset[k]; }, code;
    if ((code = g("upview"))) return openCase(code);
    if (t.closest("[data-upth]")) return showFile(+t.closest("[data-upth]").dataset.upth);
    if (t.id === "upDlOne" && UP.view) { var f = UP.view.files[UP.view.i]; return dl(b64blob(f.data, f.type).blob, f.name); }
    if ((code = g("upzip"))) { var c = UP.cases.filter(function (x) { return x.code === code; })[0]; return FBD.getFiles(code).then(function (fs_) { dl(BDC_ZIP.build(caseZipEntries(c, fs_, "")), code + ".zip"); return FBD.updateCase(code, { savedToFile: true }); }).then(function () { c.savedToFile = true; upList(); }); }
    if ((code = g("uprev"))) { var cc = UP.cases.filter(function (x) { return x.code === code; })[0]; return FBD.updateCase(code, { reviewed: !cc.reviewed }).then(function () { cc.reviewed = !cc.reviewed; upList(); }); }
    if ((code = g("updel"))) { if (!confirm("Delete this case and its files permanently? Download first if you need them.")) return; return FBD.deleteCase(code).then(function () { UP.cases = UP.cases.filter(function (x) { return x.code !== code; }); upList(); toast("Deleted."); }); }
    if (t.id === "upReload") return upLoad(true);
    if (t.id === "upOld") { var days = +$("#upOldD").value, cut = Date.now() - days * 864e5, dead = UP.cases.filter(function (x) { return x.createdAt < cut; }); if (!dead.length) return toast("Nothing older than that."); if (!confirm("Permanently delete " + dead.length + " case(s) older than " + days + " day(s)?")) return; return Promise.all(dead.map(function (x) { return FBD.deleteCase(x.code); })).then(function () { return upLoad(false); }).then(function () { toast("Deleted " + dead.length + " case(s)."); }); }
    if (t.id === "upAll") { if (!UP.cases.length) return toast("No uploads."); if (!confirm("Download all " + UP.cases.length + " case(s) as one ZIP? This reads all files once (uses free-quota reads).")) return; var all = [], chain = Promise.resolve(); UP.cases.forEach(function (c) { chain = chain.then(function () { return FBD.getFiles(c.code).then(function (fs_) { caseZipEntries(c, fs_, c.code + "/").forEach(function (x) { all.push(x); }); }); }); }); return chain.then(function () { dl(BDC_ZIP.build(all), "patient-uploads-" + new Date().toISOString().slice(0, 10) + ".zip"); }); }
  });

  // ---------- boot ----------
  VIEWS = null;

  // ---------- HOME POSTERS & VIDEOS ----------
  function mediaList(k) { ensureTop("media.x"); S.media = S.media || clone(E.media || { posters: [], videos: [] }); S.media[k] = S.media[k] || []; return S.media[k]; }
  function VIEWS_MEDIA() {
    var M = E.media || { posters: [], videos: [] }, ps = M.posters || [], vs = M.videos || [];
    function ctl(k, i, n, on) { return '<div class="row" style="margin-top:8px">' + '<button type="button" class="btn ghost sm" data-mup="' + k + ":" + i + '"' + (i === 0 ? " disabled" : "") + '>⬆ Up / اوپر</button><button type="button" class="btn ghost sm" data-mdn="' + k + ":" + i + '"' + (i === n - 1 ? " disabled" : "") + '>⬇ Down / نیچے</button>' + CHK("Show on website / ویب سائٹ پر دکھائیں", "media." + k + "." + i + ".on") + '<button type="button" class="btn danger sm" data-mdel="' + k + ":" + i + '">🗑 Delete / ختم کریں</button></div>'; }
    return '<div class="card"><h2>Home page posters &amp; videos <span class="ur">· ہوم پیج کے پوسٹر اور ویڈیوز</span></h2><p class="hint">These appear in the poster band at the top of the home page. Change a picture, hide it, move it up or down, delete it, or add a new one. After changes press <b>Save to website now</b> (Publish &amp; backup tab).</p></div>' +
      '<div class="card"><h3>Posters / پوسٹر</h3>' + (ps.length ? "" : '<p class="hint">No posters yet.</p>') + ps.map(function (x, i) {
        return '<div class="item"><div class="item-h"><img src="' + esc(photoSrc(x.src)) + '" alt="" width="110" style="border-radius:10px;opacity:' + (x.on === false ? ".4" : "1") + '"><strong>Poster ' + (i + 1) + (i === 0 ? " (big, first)" : "") + (x.on === false ? " — hidden" : "") + '</strong><button type="button" class="btn ghost sm" data-mrep="posters:' + i + '">📷 Change picture / تصویر بدلیں</button></div>' + BI("Short description (for blind users)", "media.posters." + i + ".alt") + ctl("posters", i, ps.length) + "</div>";
      }).join("") + '<div class="row" style="margin-top:12px"><button type="button" class="btn primary" data-madd="posters">➕ Add a poster / نیا پوسٹر</button></div></div>' +
      '<div class="card"><h3>Videos / ویڈیوز</h3><div class="warn"><b>Rules:</b> only videos you made, or the clinic’s own posts. Paste the <b>link</b> (YouTube / Facebook / Instagram / TikTok) <b>or</b> upload your own MP4.<br><b>MP4 upload:</b> a video file is too big for “Save to website now”; to publish an uploaded MP4 use the GitHub-token card in the Publish tab. A pasted link works with “Save to website now”.</div>' + (vs.length ? "" : '<p class="hint">No videos yet.</p>') + vs.map(function (v, i) {
        var mine = v.src && v.src.indexOf("uploads/") === 0;
        return '<div class="item"><div class="item-h"><strong>Video ' + (i + 1) + (v.on === false ? " — hidden" : "") + '</strong><span class="tag">' + (/\.(mp4|webm)/i.test(v.src || "") ? "MP4" : "Link") + "</span></div>" + '<div class="grid2">' + BI("Title", "media.videos." + i + ".title") + F("Link or file", "media.videos." + i + ".src", { kind: "url" }) + '</div><div class="row"><button type="button" class="btn ghost sm" data-mvup="' + i + '">⬆ Upload my own MP4 / اپنی MP4</button></div>' + ctl("videos", i, vs.length) + "</div>";
      }).join("") + '<div class="row" style="margin-top:12px"><button type="button" class="btn primary" data-madd="videos">➕ Add a video / نئی ویڈیو</button></div></div>';
  }
  document.addEventListener("click", function (e) {
    var a, m;
    if ((a = e.target.closest("[data-mrep]"))) { m = a.dataset.mrep.split(":"); pickImage(function (im) { var d = resizeTo(im, 1200, 300), path = "uploads/media/p-" + Date.now().toString(36) + ".webp"; addFile(path, d); mediaList("posters")[+m[1]].src = path; E = effective(); markDirty(); render(); toast("Picture ready (" + Math.round(FILES[path].size / 1024) + " KB). Now press Save to website now."); }); }
    else if ((a = e.target.closest("[data-madd]"))) { var k = a.dataset.madd; if (k === "posters") { pickImage(function (im) { var d = resizeTo(im, 1200, 300), path = "uploads/media/p-" + Date.now().toString(36) + ".webp"; addFile(path, d); mediaList("posters").push({ src: path, alt: { en: "", ur: "" }, on: true }); E = effective(); markDirty(); render(); }); } else { mediaList("videos").push({ src: "", title: { en: "", ur: "" }, on: true }); E = effective(); markDirty(); render(); } }
    else if ((a = e.target.closest("[data-mdel]"))) { m = a.dataset.mdel.split(":"); if (confirm("Delete this from the home page?")) { mediaList(m[0]).splice(+m[1], 1); E = effective(); markDirty(); render(); } }
    else if ((a = e.target.closest("[data-mup],[data-mdn]"))) { var up = !!a.dataset.mup; m = (a.dataset.mup || a.dataset.mdn).split(":"); var l = mediaList(m[0]), i = +m[1], j = up ? i - 1 : i + 1; if (j >= 0 && j < l.length) { var t0 = l[i]; l[i] = l[j]; l[j] = t0; E = effective(); markDirty(); render(); } }
    else if ((a = e.target.closest("[data-mvup]"))) { pickVideo(function (p) { mediaList("videos")[+a.dataset.mvup].src = p; E = effective(); markDirty(); render(); toast("Video added. Publish it with the GitHub-token card."); }); }
  });
    var VIEWS = { theme: function () { return VIEWS_THEME(); }, contact: VIEWS_CONTACT, team: VIEWS_TEAM, treat: VIEWS_TREAT, prices: VIEWS_PRICES, videos: VIEWS_VIDEOS, home: VIEWS_HOME, images: VIEWS_IMAGES, media: VIEWS_MEDIA, texts: VIEWS_TEXTS, design: function () { return VIEWS_DESIGN(); }, site: function () { return VIEWS_SITE(); }, est: function () { return VIEWS_EST(); }, uploads: function () { return VIEWS_UPLOADS(); }, publish: VIEWS_PUBLISH };
  var VIEWS_THEME;
  function loadLive() { if (FBD && FBUSER) return FBD.getContent().then(function (o) { if (o) { S = isObj(o) ? o : {}; return; } return loadStatic(); }).catch(loadStatic); return loadStatic(); }
  function loadStatic() { return fetch("settings.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (o) { S = isObj(o) ? o : {}; }); }
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  gate().then(function () { return loadLive(); }).then(function () { if (FBD && FBUSER) upLoad(true); }).then(function () {
    var d = LS.get("bdc_draft_admin");
    if (d) { try { var o = JSON.parse(d); if (JSON.stringify(o) !== JSON.stringify(S)) { S = o; dirty = true; $("#dirty").hidden = false; setTimeout(function () { toast("Your earlier unsaved changes were restored."); }, 300); } } catch (x) {} }
    try { var fs = JSON.parse(LS.get("bdc_files_admin") || "{}"); Object.keys(fs).forEach(function (p) { addFile(p, fs[p]); }); } catch (x) {}
    render();
  });
  window.BDCAdmin = { state: function () { return S; }, files: function () { return FILES; }, cleanSettings: cleanSettings };
})();
