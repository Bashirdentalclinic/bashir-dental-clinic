/* BASHIR DENTAL CLINIC — "Build your own estimate". Reference ranges only; the dentist confirms the plan and cost.
   Everything runs in the browser: tooth picker, rule-based guide (no external AI), totals with min–max ranges, image-based PDF (own tiny PDF writer,
   so Urdu prints correctly), WhatsApp text / Web Share with the PDF attached, print fallback. */
(function () {
  var C = window.CLINIC, root = document.getElementById("estApp"); if (!root) return;
  var KEY = "bdc_estimate_v1", LS = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var st = { qty: {}, teeth: {}, extra: {}, active: "", num: "fdi", showNum: false, p: { name: "", phone: "", age: "", gender: "", note: "" }, no: "" };
  try { var o = JSON.parse(LS.g(KEY) || "null"); if (o && o.qty) st = Object.assign(st, o); } catch (e) {}
  function lang() { return BDC.lang(); } function X(en, ur) { return lang() === "ur" ? ur : en; } function T(o) { return o ? (lang() === "ur" && o.ur ? o.ur : o.en) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function money(n) { return "Rs " + Math.round(n).toLocaleString("en-US"); }
  function items() { var E = C.estimator || {}; return (E.items || []).filter(function (i) { return i.visible !== false; }); }
  function qtyOf(i) { if (i.mode === "tooth") return ((st.teeth[i.id] || []).length) + (+st.extra[i.id] || 0); return +st.qty[i.id] || 0; }
  function rangeText(lo, hi, open) { return (lo === hi ? money(lo) : money(lo) + " – " + money(hi)) + (open ? " " + X("or more", "یا زیادہ") : ""); }
  function compute() { var rows = [], lo = 0, hi = 0, open = false; items().forEach(function (i) { var q = qtyOf(i); if (q > 0) { var a = q * i.min, b = q * Math.max(i.min, i.max); lo += a; hi += b; if (i.open) open = true; rows.push({ i: i, q: q, lo: a, hi: b }); } }); return { rows: rows, lo: lo, hi: hi, open: open }; }
  window.BDC_EST = { summary: function () { return compute().rows.length ? summaryText() : ""; }, compute: compute, state: function () { return st; } };
  function save() { LS.s(KEY, JSON.stringify(st)); }

  /* ----- tooth chart: realistic tooth pictures (own copy of the clinic app's artwork, tooth-art.js). Patient's right is on the LEFT of the picture, like the app. ----- */
  var UNI = { 18: 1, 17: 2, 16: 3, 15: 4, 14: 5, 13: 6, 12: 7, 11: 8, 21: 9, 22: 10, 23: 11, 24: 12, 25: 13, 26: 14, 27: 15, 28: 16, 38: 17, 37: 18, 36: 19, 35: 20, 34: 21, 33: 22, 32: 23, 31: 24, 41: 25, 42: 26, 43: 27, 44: 28, 45: 29, 46: 30, 47: 31, 48: 32 };
  var TYPES = [null, ["central incisor", "سامنے کا پہلا دانت"], ["lateral incisor", "سامنے کا دوسرا دانت"], ["canine (pointed tooth)", "نوکیلا دانت (کینائن)"], ["first premolar", "پہلی چھوٹی ڈاڑھ"], ["second premolar", "دوسری چھوٹی ڈاڑھ"], ["first molar", "پہلی بڑی ڈاڑھ"], ["second molar", "دوسری بڑی ڈاڑھ"], ["third molar (wisdom tooth)", "عقل ڈاڑھ"]];
  function toothName(n, ur) { var q = Math.floor(n / 10), ty = TYPES[n % 10], up = q === 1 || q === 2, right = q === 1 || q === 4; return ur ? (up ? "اوپر " : "نیچے ") + (right ? "دائیں " : "بائیں ") + ty[1] : (up ? "Upper " : "Lower ") + (right ? "right " : "left ") + ty[0]; }
  function numOf(n) { return st.num === "uni" ? UNI[n] : n; }
  function toothLabel(n, withNum) { var nm = toothName(n, lang() === "ur"); return withNum ? nm + " (" + numOf(n) + ")" : nm; }
  function namesOf(list) { return list.slice().sort(function (a, b) { return a - b; }).map(function (n) { return toothLabel(n, true); }); }
  function chart() {
    var D = window.BDC_TEETH; if (!D) return '<p class="est-empty">' + esc(X("Loading tooth chart…", "دانتوں کا چارٹ لوڈ ہو رہا ہے…")) + "</p>";
    var sel = (st.teeth[st.active] || []), G = 6, MID = 16, rows = [[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]], Y = [30, 196], TH = 110, VW = 0, midX = 0, out = "";
    rows.forEach(function (r, ri) { var x = 8; r.forEach(function (n, k) { var t = D.t[n], w = t.w; if (k === 8) { midX = x - G / 2 + MID / 2; x += MID; } var on = sel.indexOf(n) > -1, nm = toothLabel(n, st.showNum), y = Y[ri], cy = ri ? y + TH + 8 : y - 8;
      out += '<g class="tooth' + (on ? " on" : "") + '" data-t="' + n + '" tabindex="0" role="checkbox" aria-checked="' + on + '" aria-label="' + esc(nm) + '"><title>' + esc(nm) + '</title><rect class="hl" x="' + (x - 3) + '" y="' + (y - 4) + '" width="' + (w + 6) + '" height="' + (TH + 8) + '" rx="12"/><g transform="translate(' + x + "," + y + ')" pointer-events="none">' + t.svg + '</g><rect class="hit" x="' + (x - 3) + '" y="' + (y - 4) + '" width="' + (w + 6) + '" height="' + (TH + 8) + '" rx="12"/>' +
        (on ? '<g class="chk" pointer-events="none"><circle cx="' + (x + w / 2) + '" cy="' + cy + '" r="9"/><path d="M' + (x + w / 2 - 4.5) + " " + cy + 'l3 3 6-6"/></g>' : "") + (st.showNum ? '<text class="num" x="' + (x + w / 2) + '" y="' + (ri ? y - 8 : y + TH + 16) + '">' + numOf(n) + "</text>" : "") + "</g>"; x += w + G; VW = Math.max(VW, x); }); });
    VW += 4;
    return '<svg class="teeth-svg" viewBox="0 0 ' + VW + ' 330" role="group" aria-label="' + esc(X("Tooth chart", "دانتوں کا چارٹ")) + '"><defs>' + D.defs + '</defs><line class="midl" x1="' + midX + '" y1="20" x2="' + midX + '" y2="320"/>' +
      '<text class="lab" x="' + midX / 2 + '" y="14">◄ ' + esc(X("Your right", "آپ کا دایاں")) + '</text><text class="lab" x="' + (midX + (VW - midX) / 2) + '" y="14">' + esc(X("Your left", "آپ کا بایاں")) + ' ►</text>' +
      '<text class="lab big" x="10" y="' + (Y[0] + TH + 36) + '" style="text-anchor:start">' + esc(X("Upper jaw", "اوپر کا جبڑا")) + '</text><text class="lab big" x="10" y="' + (Y[1] - 20) + '" style="text-anchor:start">' + esc(X("Lower jaw", "نیچے کا جبڑا")) + "</text>" + out + "</svg>";
  }
  /* ----- rule-based guide (no AI service; simple keyword matching, EN + Urdu + Roman Urdu) ----- */
  var RULES = [
    [/cavity|hole|decay|sweet|sensitiv|keera|keeda|sorakh|کیویٹی|سوراخ|کیڑ|حساس|ٹھنڈا|گرم/i, ["filling"], "Looks like it could be a cavity or sensitivity — often a filling.", "یہ کیویٹی یا حساسیت لگتی ہے — اکثر فلنگ ہوتی ہے۔"],
    [/night|throb|severe|nerve|abscess|pus|raat|dard bahut|نس|رات|شدید درد|پیپ|دھڑک/i, ["rct", "ext1"], "Severe or night pain can mean a nerve problem — a root canal or, if the tooth cannot be saved, an extraction.", "شدید یا رات کا درد نس کا مسئلہ ہو سکتا ہے — روٹ کینال یا اگر دانت نہ بچے تو ایکسٹریکشن۔"],
    [/broken|chip|crack|tooth fell|toot|ٹوٹ|چپ|دراڑ/i, ["filling", "crown3d"], "A broken tooth may need a filling or a crown, depending on how much is left.", "ٹوٹے دانت کو فلنگ یا کراؤن کی ضرورت ہو سکتی ہے، کتنا حصہ بچا ہے اس پر منحصر ہے۔"],
    [/remove|extract|pull|nikal|loose|hil|نکال|ہل|خراب دانت/i, ["ext1", "ext2"], "Extractions can be simple or complicated (for example wisdom or broken teeth).", "ایکسٹریکشن سادہ یا مشکل ہو سکتی ہے (مثلاً عقل داڑھ یا ٹوٹے دانت)۔"],
    [/gap|missing|bridge|gum se|dant nahi|خالی|گر گ|برج|دانت نہیں/i, ["crown3d", "pdent"], "Gaps can be filled with a bridge (counted as crown units: abutment teeth + replaced tooth) or dentures.", "خالی جگہ برج (کراؤن یونٹس گنے جاتے ہیں: ساتھ کے دانت + نیا دانت) یا ڈینچر سے پُر ہوتی ہے۔"],
    [/bleed|gum|breath|tartar|safai|clean|plaque|مسوڑھ|خون|بو|ٹارٹر|صفائی/i, ["scale"], "Bleeding gums, bad breath and tartar are usually treated with scaling and polishing.", "مسوڑھوں سے خون، بو اور ٹارٹر کا عموماً اسکیلنگ اور پالشنگ سے علاج ہوتا ہے۔"],
    [/yellow|stain|white|whiten|peel|پیلے|داغ|سفید|وائٹ/i, ["scale", "white"], "Stains often come off with scaling; whitening lightens the natural shade.", "داغ اکثر اسکیلنگ سے اتر جاتے ہیں؛ وائٹننگ قدرتی رنگ ہلکا کرتی ہے۔"],
    [/crooked|braces|align|teda|tedha|ٹیڑھ|بریس|سیدھ/i, ["braces"], "Crooked teeth are straightened with braces after a consultation.", "ٹیڑھے دانت مشاورت کے بعد بریسز سے سیدھے کیے جاتے ہیں۔"],
    [/denture|no teeth|false teeth|batti|بتیسی|ڈینچر|مصنوعی/i, ["fdent", "pdent"], "Dentures replace several or all teeth.", "ڈینچر کئی یا تمام دانتوں کا متبادل ہیں۔"]
  ];
  function guide(text) { var hit = [], seen = {}; RULES.forEach(function (r) { if (r[0].test(text)) { r[1].forEach(function (id) { seen[id] = 1; }); hit.push(r); } }); return { hits: hit, ids: Object.keys(seen) }; }
  function add(id) { var i = items().filter(function (x) { return x.id === id; })[0]; if (!i) return; if (i.mode === "tooth") st.extra[id] = (+st.extra[id] || 0) + 1; else st.qty[id] = (+st.qty[id] || 0) + 1; save(); render(); }

  /* ----- render ----- */
  function render() {
    var E = C.estimator || {}; if (E.on === false) { root.innerHTML = '<p class="est-empty">' + esc(X("The estimate tool is switched off right now.", "تخمینہ ٹول فی الحال بند ہے۔")) + "</p>"; return; }
    var it = items(), tl = it.filter(function (i) { return i.mode === "tooth"; }), res = compute(), focusId = (document.activeElement || {}).id;
    if (!st.active || !tl.some(function (i) { return i.id === st.active; })) st.active = tl.length ? tl[0].id : "";
    var h = '<div class="est"><div>';
    h += '<div class="est-card"><h2>1. ' + esc(X("Tell us what bothers you (optional)", "اپنا مسئلہ لکھیں (اختیاری)")) + '</h2><textarea id="gTxt" rows="2" style="width:100%;padding:10px;border:1px solid #bcd3e6;border-radius:10px;font:inherit" placeholder="' + esc(X("e.g. pain with cold drinks, a broken tooth, bleeding gums…", "مثلاً ٹھنڈے سے درد، ٹوٹا دانت، مسوڑھوں سے خون…")) + '"></textarea><div id="gOut" aria-live="polite"></div><p class="warn-note">' + esc(X("A simple helper that suggests treatments from your words. It is not a diagnosis and not an AI doctor.", "یہ آپ کے الفاظ سے علاج تجویز کرنے والا سادہ مددگار ہے۔ یہ تشخیص نہیں اور نہ AI ڈاکٹر۔")) + "</p></div>";
    if (tl.length) h += '<div class="est-card" style="margin-top:14px"><h2>2. ' + esc(X("Mark teeth (optional)", "دانت نشان زد کریں (اختیاری)")) + '</h2><div class="est-in"><label>' + esc(X("Mark teeth for:", "اس علاج کے لیے دانت:")) + '<select id="actSel">' + tl.map(function (i) { return '<option value="' + i.id + '"' + (i.id === st.active ? " selected" : "") + ">" + esc(T(i.name)) + "</option>"; }).join("") + '</select></label><div><label class="chk"><input type="checkbox" id="showNum"' + (st.showNum ? " checked" : "") + '> ' + esc(X("Show tooth numbers", "دانتوں کے نمبر دکھائیں")) + '</label>' + (st.showNum ? '<span class="seg" role="group" aria-label="' + esc(X("Numbering", "نمبرنگ")) + '"><button type="button" data-n="fdi" class="' + (st.num === "fdi" ? "on" : "") + '">FDI</button><button type="button" data-n="uni" class="' + (st.num === "uni" ? "on" : "") + '">1–32</button></span>' : "") + '</div></div><div class="teeth-wrap">' + chart() + '</div><p class="warn-note">' + esc(X("Tap a tooth to select it (tap again to remove). Hold your finger on a tooth or hover to see its name. Not sure which tooth? Skip this and use the + buttons below.", "دانت پر ٹیپ کر کے شامل/ہٹائیں۔ یقین نہ ہو تو یہ چھوڑ کر نیچے + بٹن استعمال کریں۔")) + "</p></div>";
    h += '<div class="est-card" style="margin-top:14px"><h2>3. ' + esc(X("Choose treatments", "علاج منتخب کریں")) + "</h2>" + it.map(function (i) {
      var q = qtyOf(i), tt = namesOf(st.teeth[i.id] || []).join(", ");
      return '<div class="est-row"><div class="nm"><b>' + esc(T(i.name)) + "</b><small>" + esc(rangeText(i.min, Math.max(i.min, i.max), i.open)) + " · " + esc(T(i.unit)) + (tt ? " · " + esc(X("Teeth", "دانت")) + ": " + esc(tt) : "") + '</small></div><div class="stepper"><button type="button" data-d="-1" data-id="' + i.id + '" aria-label="' + esc(X("Less ", "کم ") + T(i.name)) + '">−</button><output aria-live="polite">' + q + '</output><button type="button" data-d="1" data-id="' + i.id + '" aria-label="' + esc(X("More ", "زیادہ ") + T(i.name)) + '">+</button></div></div>';
    }).join("") + "</div></div>";
    h += '<aside class="est-sum"><div class="est-card"><h2>' + esc(X("Your estimate", "آپ کا تخمینہ")) + "</h2>";
    if (!res.rows.length) h += '<p class="est-empty">' + esc(X("Nothing selected yet. Choose a treatment to see an estimate.", "ابھی کچھ منتخب نہیں۔ تخمینہ دیکھنے کے لیے علاج چنیں۔")) + "</p>";
    else h += res.rows.map(function (r) { return '<div class="est-row"><div class="nm">' + esc(T(r.i.name)) + " × " + r.q + '</div><div dir="ltr" style="text-align:end">' + esc(rangeText(r.lo, r.hi, false)) + "</div></div>"; }).join("") + '<div class="est-row"><b>' + esc(X("Total (approx.)", "کل (تقریباً)")) + '</b><div class="total" id="tot" dir="ltr">' + esc(rangeText(res.lo, res.hi, res.open)) + "</div></div>";
    h += '<p class="warn-note">' + esc(T(C.estimator.disclaimer)) + '</p><div class="est-in"><input id="pName" placeholder="' + esc(X("Your name (optional)", "آپ کا نام (اختیاری)")) + '" value="' + esc(st.p.name) + '" autocomplete="name"><input id="pPhone" inputmode="tel" placeholder="' + esc(X("WhatsApp number (optional)", "واٹس ایپ نمبر (اختیاری)")) + '" value="' + esc(st.p.phone) + '" autocomplete="tel"><input id="pAge" inputmode="numeric" placeholder="' + esc(X("Age (optional)", "عمر (اختیاری)")) + '" value="' + esc(st.p.age) + '"><select id="pGen"><option value="">' + esc(X("Gender (optional)", "جنس (اختیاری)")) + "</option>" + [["M", "Male", "مرد"], ["F", "Female", "عورت"], ["O", "Other", "دیگر"]].map(function (g) { return '<option value="' + g[0] + '"' + (st.p.gender === g[0] ? " selected" : "") + ">" + esc(X(g[1], g[2])) + "</option>"; }).join("") + '</select></div><textarea id="pNote" rows="2" style="width:100%;padding:10px;border:1px solid #bcd3e6;border-radius:10px;font:inherit" placeholder="' + esc(X("Note for the dentist (optional)", "ڈاکٹر کے لیے نوٹ (اختیاری)")) + '">' + esc(st.p.note) + "</textarea>";
    h += '<div class="est-actions"><button type="button" class="btn btn-primary" id="bPdf"' + (res.rows.length ? "" : " disabled") + '>⬇ ' + esc(X("Download PDF", "PDF ڈاؤن لوڈ کریں")) + '</button><button type="button" class="btn btn-primary" id="bWa" style="background:#1FA855"' + (res.rows.length ? "" : " disabled") + '>' + esc(X("Send to the clinic on WhatsApp", "کلینک کو واٹس ایپ پر بھیجیں")) + '</button><button type="button" class="btn btn-outline" id="bPrint"' + (res.rows.length ? "" : " disabled") + '>🖨 ' + esc(X("Print", "پرنٹ")) + '</button><button type="button" class="btn btn-outline" id="bReset">' + esc(X("Start again", "نئے سرے سے")) + '</button></div><div id="eMsg" class="warn-note" role="status"></div></div></aside></div>';
    root.innerHTML = h; bind(); if (focusId && document.getElementById(focusId)) document.getElementById(focusId).focus();
  }
  function msg(t) { var m = document.getElementById("eMsg"); if (m) m.textContent = t; }
  function bind() {
    var $ = function (s) { return root.querySelector(s); };
    root.querySelectorAll(".stepper button").forEach(function (b) { b.onclick = function () { var id = b.dataset.id, d = +b.dataset.d, i = items().filter(function (x) { return x.id === id; })[0]; if (i.mode === "tooth") { var ex = (+st.extra[id] || 0) + d; if (d < 0 && ex < 0) { var t = st.teeth[id] || []; t.pop(); st.teeth[id] = t; ex = 0; } st.extra[id] = Math.max(0, Math.min(32, ex)); } else st.qty[id] = Math.max(0, Math.min(20, (+st.qty[id] || 0) + d)); save(); render(); }; });
    function tg(e) { var g = e.target.closest(".tooth"); if (!g) return; var n = +g.dataset.t, a = st.teeth[st.active] || [], k = a.indexOf(n); if (k > -1) a.splice(k, 1); else if (a.length + (+st.extra[st.active] || 0) < 32) a.push(n); st.teeth[st.active] = a; save(); render(); }
    var sv = $(".teeth-svg"); if (sv) { sv.addEventListener("click", tg); sv.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tg(e); var el = root.querySelector('.tooth[data-t="' + e.target.closest(".tooth").dataset.t + '"]'); if (el) el.focus(); } }); }
    var as = $("#actSel"); if (as) as.onchange = function () { st.active = as.value; save(); render(); };
    var sn = $("#showNum"); if (sn) sn.onchange = function () { st.showNum = sn.checked; save(); render(); };
    root.querySelectorAll("[data-n]").forEach(function (b) { b.onclick = function () { st.num = b.dataset.n; save(); render(); }; });
    var gt = $("#gTxt"); gt.value = st.guide || ""; function gd() { st.guide = gt.value; var g = guide(gt.value), o = $("#gOut"); if (!gt.value.trim()) { o.innerHTML = ""; return; } if (!g.hits.length) { o.innerHTML = '<p class="warn-note">' + esc(X("We could not match that. Pick treatments below, or book a check-up and the dentist will advise.", "یہ نہیں سمجھ سکے۔ نیچے علاج چنیں یا چیک اپ بک کریں، ڈاکٹر مشورہ دے گا۔")) + "</p>"; return; }
      o.innerHTML = g.hits.map(function (r) { return '<div class="f-card"><p>' + esc(X(r[2], r[3])) + '</p><div class="f-links">' + r[1].map(function (id) { var i = items().filter(function (x) { return x.id === id; })[0]; return i ? '<button type="button" class="btn btn-outline" data-add="' + id + '">+ ' + esc(T(i.name)) + "</button>" : ""; }).join("") + "</div></div>"; }).join(""); o.querySelectorAll("[data-add]").forEach(function (b) { b.onclick = function () { add(b.dataset.add); }; }); }
    gt.oninput = function () { gd(); save(); }; gd();
    [["#pName", "name"], ["#pPhone", "phone"], ["#pAge", "age"], ["#pGen", "gender"], ["#pNote", "note"]].forEach(function (p) { var e = $(p[0]); e.oninput = e.onchange = function () { st.p[p[1]] = e.value; save(); }; });
    $("#bReset").onclick = function () { if (confirm(X("Clear this estimate?", "یہ تخمینہ صاف کریں؟"))) { st = { qty: {}, teeth: {}, extra: {}, active: "", num: st.num, showNum: st.showNum, p: { name: "", phone: "", age: "", gender: "", note: "" }, no: "" }; save(); render(); } };
    $("#bPrint").onclick = function () { window.print(); };
    $("#bPdf").onclick = function () { makePdf().then(function (f) { download(f); msg(X("PDF saved to your device.", "PDF آپ کے آلے میں محفوظ ہو گئی۔")); }).catch(function (e) { msg(X("Could not make the PDF — use Print and choose “Save as PDF”.", "PDF نہیں بن سکی — پرنٹ دبا کر “Save as PDF” چنیں۔")); }); };
    $("#bWa").onclick = sendWa;
  }

  /* ----- text summary / WhatsApp ----- */
  function number() { if (!st.no) { var d = new Date(); st.no = "BDC-" + String(d.getFullYear()).slice(2) + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); save(); } return st.no; }
  function summaryText() {
    var r = compute(), L = ["*" + T(C.name) + "*", X("Treatment estimate request", "علاج کے تخمینے کی درخواست") + " — " + number(), ""];
    if (st.p.name) L.push(X("Name", "نام") + ": " + st.p.name); if (st.p.phone) L.push("WhatsApp: " + st.p.phone); if (st.p.age || st.p.gender) L.push(X("Age/Gender", "عمر/جنس") + ": " + [st.p.age, st.p.gender].filter(Boolean).join(" / "));
    L.push(""); r.rows.forEach(function (x) { var tt = (st.teeth[x.i.id] || []); L.push("• " + T(x.i.name) + " × " + x.q + " = " + rangeText(x.lo, x.hi, false) + (tt.length ? " (" + namesOf(tt).join("; ") + ")" : "")); });
    L.push("", X("Total (approx.)", "کل (تقریباً)") + ": " + rangeText(r.lo, r.hi, r.open)); if (st.p.note) L.push(X("Note", "نوٹ") + ": " + st.p.note);
    L.push("", "_" + T(C.estimator.disclaimer) + "_"); return L.join("\n");
  }
  function sendWa() {
    var res = compute(); if (!res.rows.length) return; var txt = summaryText(), wa = "https://wa.me/" + (window.CLINIC_WHATSAPP || "923070745426") + "?text=" + encodeURIComponent(txt);
    var win = null; var canFiles = !!(navigator.canShare && navigator.share);
    if (!canFiles) win = window.open(wa, "_blank");   // opened synchronously (popup-blocker safe)
    makePdf().then(function (f) {
      if (canFiles && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: T(C.name) + " — " + number(), text: txt }).then(function () { msg(X("Shared. Please choose the clinic’s WhatsApp and press Send.", "شیئر ہو گیا۔ کلینک کا واٹس ایپ چن کر Send دبائیں۔")); }).catch(function (e) { if (e && e.name === "AbortError") return; throw e; });
      download(f); if (!win) win = window.open(wa, "_blank"); if (!win) location.href = wa; msg(X("WhatsApp opened with your estimate as text. The PDF was also saved — attach it in the chat if you like. Nothing is sent until you press Send; the clinic will confirm after examination.", "واٹس ایپ آپ کے تخمینے کے متن کے ساتھ کھل گیا۔ PDF بھی محفوظ ہوئی — چاہیں تو چیٹ میں لگا دیں۔ Send دبانے تک کچھ نہیں جاتا؛ کلینک معائنے کے بعد تصدیق کرے گا۔"));
    }).catch(function () { if (!win) win = window.open(wa, "_blank"); msg(X("WhatsApp opened with the text summary (PDF was not available on this device).", "واٹس ایپ متن کے ساتھ کھلا (اس آلے پر PDF دستیاب نہیں ہوئی)۔")); });
  }
  function download(f) { var a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

  /* ----- PDF: draw pages on canvas (Urdu-safe), wrap JPEGs in a minimal PDF ----- */
  function loadImg(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function makePdf() {
    var res = compute(), ur = lang() === "ur", PW = 1240, PH = 1754, M = 70, pages = [], cv, cx, y;
    var fam = ur ? "'Noto Naskh Arabic','Noto Nastaliq Urdu','Jameel Noori Nastaleeq','Segoe UI',Tahoma,serif" : "'Poppins','Segoe UI',Arial,sans-serif";
    var wait = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 24px " + (ur ? "'Noto Naskh Arabic'" : "Poppins"), ur ? "ابج" : "Ab")]).catch(function () {}) : Promise.resolve();
    return Promise.all([loadImg("assets/logo.png"), wait]).then(function (a) {
      var logo = a[0];
      function np() { cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, PW, PH); cx.direction = ur ? "rtl" : "ltr"; pages.push(cv); y = M; }
      function font(sz, w) { cx.font = (w || 400) + " " + sz + "px " + fam; }
      function tx(s, x, yy, o) { o = o || {}; font(o.sz || 26, o.w); cx.fillStyle = o.c || "#13283D"; cx.textAlign = o.al || (ur ? "right" : "left"); cx.textBaseline = "alphabetic"; cx.fillText(s, x, yy); }
      function wrap(s, maxW, sz, w) { font(sz, w); var words = String(s).split(/\s+/), lines = [], cur = ""; words.forEach(function (wd) { var t = cur ? cur + " " + wd : wd; if (cx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }); if (cur) lines.push(cur); return lines; }
      var xs = ur ? PW - M : M, xe = ur ? M : PW - M;
      function header() { cx.fillStyle = "#0B2A4A"; cx.fillRect(0, 0, PW, 190); if (logo) { cx.save(); cx.beginPath(); cx.arc(ur ? PW - M - 50 : M + 50, 95, 50, 0, 7); cx.clip(); cx.drawImage(logo, ur ? PW - M - 100 : M, 45, 100, 100); cx.restore(); }
        var hx = ur ? PW - M - 125 : M + 125; tx(T(C.name), hx, 85, { sz: 42, w: 700, c: "#fff" }); tx(X("Treatment estimate (reference)", "علاج کا تخمینہ (حوالہ)"), hx, 130, { sz: 26, c: "#cfe6fa" });
        tx(number() + "  ·  " + new Date().toLocaleDateString(ur ? "ur-PK" : "en-GB"), hx, 165, { sz: 22, c: "#9ec5e6" }); y = 240; }
      np(); header();
      var d = st.p, info = [[X("Name", "نام"), d.name], [X("WhatsApp", "واٹس ایپ"), d.phone], [X("Age", "عمر"), d.age], [X("Gender", "جنس"), d.gender ? { M: X("Male", "مرد"), F: X("Female", "عورت"), O: X("Other", "دیگر") }[d.gender] : ""]].filter(function (r) { return r[1]; });
      if (info.length) { info.forEach(function (r) { tx(r[0] + ": " + r[1], xs, y, { sz: 26 }); y += 38; }); y += 14; }
      function th() { cx.fillStyle = "#E6F1FA"; cx.fillRect(M, y - 34, PW - 2 * M, 50); var cName = ur ? PW - M - 14 : M + 14, cQ = ur ? 640 : 600, cR = ur ? M + 14 : PW - M - 14;
        tx(X("Treatment", "علاج"), cName, y, { sz: 24, w: 700 }); tx(X("Qty", "تعداد"), cQ, y, { sz: 24, w: 700, al: "center" }); tx(X("Approx. cost", "تقریبی خرچ"), cR, y, { sz: 24, w: 700, al: ur ? "left" : "right" }); y += 46; }
      th();
      res.rows.forEach(function (r) {
        var nm = T(r.i.name), tt = (st.teeth[r.i.id] || []), sub = T(r.i.unit) + (tt.length ? " · " + X("Teeth", "دانت") + ": " + namesOf(tt).join("; ") : ""), lines = wrap(nm, 520, 25, 600), sl = wrap(sub, PW - 2 * M - 700 + 520 - 40, 20, 400), hh = lines.length * 34 + sl.length * 28 + 20;
        if (y + hh > PH - 420) { np(); y = M + 20; th(); }
        var cName = ur ? PW - M - 14 : M + 14, cQ = ur ? 640 : 600, cR = ur ? M + 14 : PW - M - 14;
        lines.forEach(function (l, k) { tx(l, cName, y + k * 34, { sz: 25, w: 600 }); }); sl.forEach(function (l, k) { tx(l, cName, y + lines.length * 34 + k * 28 - 2, { sz: 20, c: "#566B80" }); });
        tx(String(r.q), cQ, y, { sz: 26, al: "center" }); cx.direction = "ltr"; tx(rangeText(r.lo, r.hi, false), cR, y, { sz: 24, al: ur ? "left" : "right" }); cx.direction = ur ? "rtl" : "ltr";
        y += hh; cx.strokeStyle = "#dbe7f2"; cx.beginPath(); cx.moveTo(M, y - 28); cx.lineTo(PW - M, y - 28); cx.stroke();
      });
      if (y > PH - 420) { np(); y = M + 20; }
      y += 20; cx.fillStyle = "#0470B5"; cx.fillRect(M, y - 36, PW - 2 * M, 80); tx(X("Total (approx.)", "کل (تقریباً)"), ur ? PW - M - 20 : M + 20, y + 16, { sz: 28, w: 700, c: "#fff" }); cx.direction = "ltr"; tx(rangeText(res.lo, res.hi, res.open), ur ? M + 20 : PW - M - 20, y + 16, { sz: 32, w: 700, c: "#fff", al: ur ? "left" : "right" }); cx.direction = ur ? "rtl" : "ltr"; y += 110;
      if (d.note) { wrap(X("Note: ", "نوٹ: ") + d.note, PW - 2 * M, 24).forEach(function (l) { tx(l, xs, y, { sz: 24 }); y += 34; }); y += 10; }
      cx.fillStyle = "#FFF6E0"; var dl = wrap(T(C.estimator.disclaimer), PW - 2 * M - 40, 23, 600), bh = dl.length * 32 + 30; cx.fillRect(M, y - 24, PW - 2 * M, bh); dl.forEach(function (l, k) { tx(l, ur ? PW - M - 20 : M + 20, y + 8 + k * 32, { sz: 23, c: "#5C3B00", w: 600 }); }); y += bh + 20;
      cx.fillStyle = "#13283D"; var addr = T(C.address) || ""; cx.direction = "ltr"; tx(T(C.name) + (C.phones && C.phones[0] ? "  ·  " + C.phones[0].label : "") + "  ·  WhatsApp 0307-0745426", ur ? PW - M : M, PH - 90, { sz: 22, al: ur ? "right" : "left" }); cx.direction = ur ? "rtl" : "ltr"; if (addr) tx(String(addr).slice(0, 90), xs, PH - 56, { sz: 20, c: "#566B80" });
      var jp = pages.map(function (c) { return c.toDataURL("image/jpeg", 0.88).split(",")[1]; });
      var blob = buildPdf(jp, PW, PH), f; try { f = new File([blob], "estimate-" + number() + ".pdf", { type: "application/pdf" }); } catch (e) { f = blob; f.name = "estimate-" + number() + ".pdf"; } return f;
    });
  }
  function buildPdf(jpgs, w, h) {
    var parts = [], offs = [], len = 0, enc = new TextEncoder(); function put(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function b64(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
    var n = jpgs.length, objs = 2 + n * 3; put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"); function obj(id, body) { offs[id] = len; put(id + " 0 obj\n" + body + "\nendobj\n"); }
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); var kids = []; for (var i = 0; i < n; i++) kids.push((3 + i * 3) + " 0 R"); obj(2, "<< /Type /Pages /Count " + n + " /Kids [" + kids.join(" ") + "] >>");
    var PWpt = 595.28, PHpt = 841.89;
    jpgs.forEach(function (j, i) { var pid = 3 + i * 3, cid = pid + 1, iid = pid + 2, data = b64(j), content = "q " + PWpt + " 0 0 " + PHpt + " 0 0 cm /Im0 Do Q";
      obj(pid, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PWpt + " " + PHpt + "] /Resources << /XObject << /Im0 " + iid + " 0 R >> >> /Contents " + cid + " 0 R >>");
      obj(cid, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
      offs[iid] = len; put(iid + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + w + " /Height " + h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + data.length + " >>\nstream\n"); put(data); put("\nendstream\nendobj\n"); });
    var xr = len; put("xref\n0 " + (objs + 1) + "\n0000000000 65535 f \n"); for (var k = 1; k <= objs; k++) put(("0000000000" + offs[k]).slice(-10) + " 00000 n \n");
    put("trailer\n<< /Size " + (objs + 1) + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF\n"); return new Blob(parts, { type: "application/pdf" });
  }
  window.BDC_EST.buildPdf = buildPdf;
  document.addEventListener("bdc:render", render);
})();
