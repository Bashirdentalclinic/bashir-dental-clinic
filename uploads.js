/* BASHIR DENTAL CLINIC — "Add photos / documents of your case". Patients upload tooth photos, X-ray images or PDFs; ONLY the logged-in clinic can open them.
   Stored as small compressed documents in the WEBSITE's own free Firebase project (Firestore; Storage needs a paid plan). Deleted automatically (default 7 days).
   Public pages can only CREATE a case (see firestore.rules) — they cannot read, list or change anything. If Firebase is not set up/reachable, a WhatsApp fallback is offered. */
(function () {
  var C = window.CLINIC, F = window.BDC_FIREBASE || {}, WA = "923070745426", MAXF = 5, MAX_PDF = 600000, TARGET = 220000, LOGK = "bdc_up_log";
  function lang() { return window.BDC ? BDC.lang() : "en"; } function X(en, ur) { return lang() === "ur" ? ur : en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cfg() { var u = C.uploads || {}; return { on: u.on !== false, days: Math.max(1, Math.min(7, +u.retentionDays || 7)) }; }
  function live() { return !!(window.BDC_TEST_BACKEND || (F.apiKey && F.projectId)); }
  var LS = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function newCode() { var a = new Uint8Array(6); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; }); var s = ""; for (var i = 0; i < 6; i++) s += ALPHA[a[i] % 32]; return "BDC-" + new Date().getFullYear() + "-" + s; }
  function recent() { try { return JSON.parse(LS.g(LOGK) || "[]").filter(function (t) { return Date.now() - t < 864e5; }); } catch (e) { return []; } }

  /* ---- compression ---- */
  function readB64(blob) { return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = bad; r.readAsDataURL(blob); }); }
  function decode(file) { return new Promise(function (ok, bad) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); bad(new Error("decode")); }; i.src = u; }); }
  function toBlob(cv, q) { return new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", q); }); }
  function compressImage(file) {
    return decode(file).then(function (im) { var maxS = 1280, sc = Math.min(1, maxS / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * sc), h = Math.round(im.naturalHeight * sc), tries = 0;
      function go(w, h) { var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h); var q = 0.85; return (function step() { return toBlob(cv, q).then(function (b) { if (b.size <= TARGET || (q <= 0.46 && w <= 640)) return b; if (q > 0.5) { q -= 0.1; return step(); } return go(Math.round(w * 0.8), Math.round(h * 0.8)); }); })(); }
      return go(w, h); });
  }
  function prepare(file) {
    var t = (file.type || "").toLowerCase();
    if (t === "application/pdf") { if (file.size > MAX_PDF) return Promise.reject({ key: "pdfbig", name: file.name, size: file.size }); return readB64(file).then(function (b) { return { name: file.name, type: "application/pdf", size: file.size, b64: b, blob: file }; }); }
    if (/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(t) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) return compressImage(file).then(function (b) { return readB64(b).then(function (s) { return { name: file.name.replace(/\.[^.]+$/, "") + ".jpg", type: "image/jpeg", size: b.size, b64: s, blob: b }; }); }, function () { return Promise.reject({ key: "decode", name: file.name }); });
    return Promise.reject({ key: "type", name: file.name });
  }
  function kb(n) { return Math.round(n / 1024) + " KB"; }

  /* ---- REST commit (no SDK on public pages) ---- */
  function commitUrl() { return window.BDC_TEST_BACKEND ? window.BDC_TEST_BACKEND + "/v1/projects/test/databases/(default)/documents:commit" : "https://firestore.googleapis.com/v1/projects/" + F.projectId + "/databases/(default)/documents:commit?key=" + encodeURIComponent(F.apiKey); }
  function docName(path) { return "projects/" + (window.BDC_TEST_BACKEND ? "test" : F.projectId) + "/databases/(default)/documents/" + path; }
  function S(v) { return { stringValue: String(v) }; } function I(v) { return { integerValue: String(v) }; }
  function send(code, st, expireMs) {
    var exp = new Date(expireMs).toISOString(), total = st.files.reduce(function (a, f) { return a + f.size; }, 0), fields = { code: S(code), expireAt: { timestampValue: exp }, consent: { booleanValue: true }, nFiles: I(st.files.length), bytes: I(total), reviewed: { booleanValue: false }, note: S(""), savedToFile: { booleanValue: false }, lang: S(lang()) };
    if (st.name.trim()) fields.name = S(st.name.trim().slice(0, 80)); if (st.phone.trim()) fields.phone = S(st.phone.trim().slice(0, 25)); if (/^\d{1,3}$/.test(st.age.trim())) fields.age = S(st.age.trim()); if (st.problem.trim()) fields.problem = S(st.problem.trim().slice(0, 1000)); if (st.estimate) fields.estimate = S(st.estimate.slice(0, 4000));
    var writes = [{ update: { name: docName("caseUploads/" + code), fields: fields }, updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }];
    st.files.forEach(function (f, i) { writes.push({ update: { name: docName("caseUploads/" + code + "/files/f" + i), fields: { name: S(f.name.slice(0, 120)), type: S(f.type), size: I(f.size), data: S(f.b64), idx: I(i), expireAt: { timestampValue: exp } } }, updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }); });
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ac && ac.abort(); }, 60000);
    return fetch(commitUrl(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: writes }), signal: ac && ac.signal }).then(function (r) { clearTimeout(to); if (r.ok) return true; var e = new Error("http" + r.status); e.status = r.status; throw e; });
  }

  /* ---- component ---- */
  function mount(el, opts) {
    opts = opts || {}; var st = { files: [], name: "", phone: "", age: "", problem: "", consent: false, busy: false, msg: "", err: "", done: null, estimate: "" };
    function waText(code) { var L = [X("Hello Bashir Dental Clinic,", "السلام علیکم بشیر ڈینٹل کلینک،")]; if (code) L.push(X("I uploaded photos/documents on your website. Reference code: ", "میں نے آپ کی ویب سائٹ پر تصاویر/دستاویزات اپ لوڈ کی ہیں۔ حوالہ کوڈ: ") + code); else L.push(X("I would like to send photos of my teeth. I will attach them in this chat.", "میں اپنے دانتوں کی تصاویر بھیجنا چاہتا/چاہتی ہوں۔ میں انہیں اس چیٹ میں لگا دوں گا/گی۔"));
      if (st.name.trim()) L.push(X("Name: ", "نام: ") + st.name.trim()); if (st.phone.trim()) L.push("WhatsApp: " + st.phone.trim()); if (st.problem.trim()) L.push(X("Problem: ", "مسئلہ: ") + st.problem.trim()); var est = opts.estimate && opts.estimate(); if (est) L.push("", est); return L.join("\n"); }
    function wa(code) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(waText(code)); }
    function drawEmb() {   /* compact version used INSIDE the booking form: pick photos, optionally upload with the booking, or share them on WhatsApp */
      var c = cfg(), can = live() && c.on, d = st.done, h = "";
      if (d) h += '<div class="upl-ok" role="status"><b>✓ ' + esc(X("Photos uploaded. Reference code:", "تصاویر اپ لوڈ ہو گئیں۔ حوالہ کوڈ:")) + '</b> <span class="upl-code" dir="ltr" id="upCodeEmb">' + esc(d.code) + "</span></div>";
      h += '<label class="upl-drop"><input type="file" id="upFile" accept="image/*,application/pdf" multiple' + (st.files.length >= MAXF ? " disabled" : "") + '><span>＋ ' + esc(X("Choose photos / X-ray / PDF (up to " + MAXF + ")", "تصاویر / ایکس رے / PDF چنیں (زیادہ سے زیادہ " + MAXF + ")")) + "</span></label>";
      h += '<div class="upl-list">' + st.files.map(function (f, i) { return '<div class="upl-item">' + (f.type === "application/pdf" ? '<span class="pdf">PDF</span>' : '<img alt="" src="' + f.url + '">') + "<div><b>" + esc(f.name) + "</b><br><small>" + kb(f.size) + '</small></div><button type="button" class="btn btn-outline" data-rm="' + i + '" aria-label="' + esc(X("Remove ", "ہٹائیں ") + f.name) + '">✕</button></div>'; }).join("") + "</div>";
      if (st.files.length) {
        if (can) h += '<label class="chk upl-consent"><input type="checkbox" id="upConsent"' + (st.consent ? " checked" : "") + '><span>' + esc(X("Also upload these photos securely with my request, so the dentist can see them (kept " + c.days + " days, then deleted). I agree that Bashir Dental Clinic stores them and my booking details only for this purpose.", "یہ تصاویر میری درخواست کے ساتھ محفوظ طریقے سے اپ لوڈ کریں تاکہ ڈاکٹر دیکھ سکے (" + c.days + " دن رکھی جاتی ہیں، پھر ڈیلیٹ)۔ میں اجازت دیتا/دیتی ہوں کہ بشیر ڈینٹل کلینک انہیں اور میری بکنگ کی معلومات صرف اسی مقصد کے لیے محفوظ کرے۔")) + "</span></label>";
        else h += '<div class="geo bad upl-off">' + esc(live() ? X("Secure upload is switched off right now — use the WhatsApp button.", "محفوظ اپ لوڈ فی الحال بند ہے — واٹس ایپ بٹن استعمال کریں۔") : X("Secure upload is not set up yet — use the WhatsApp button.", "محفوظ اپ لوڈ ابھی سیٹ نہیں — واٹس ایپ بٹن استعمال کریں۔")) + "</div>";
        h += '<div class="row-btns"><button type="button" class="btn btn-outline" id="upShare">💬 ' + esc(X("Send photos on WhatsApp", "تصاویر واٹس ایپ پر بھیجیں")) + '</button></div><small class="muted">' + esc(X("Tip: if your phone cannot attach them automatically, the photos are saved to your phone and WhatsApp opens — you must attach them in the chat yourself.", "اگر فون خود تصاویر نہ لگا سکے تو تصاویر آپ کے فون میں محفوظ ہوں گی اور واٹس ایپ کھلے گا — آپ کو چیٹ میں خود تصاویر لگانی ہوں گی۔")) + "</small>";
      }
      h += '<div class="upl-msg" role="status" aria-live="polite">' + (st.err ? '<span class="err">' + esc(st.err) + "</span>" : esc(st.msg)) + "</div>"; el.innerHTML = h; bind();
    }
    function draw() {
      if (opts.embedded) return drawEmb();
      var c = cfg(), can = live() && c.on, d = st.done;
      var h = '<div class="upl card"><h3>📷 ' + esc(X("Add photos of your teeth (optional)", "اپنے دانتوں کی تصاویر شامل کریں (اختیاری)")) + "</h3>";
      if (d) { h += '<div class="upl-ok" role="status"><b>✓ ' + esc(X("Received. Your reference code:", "موصول ہو گیا۔ آپ کا حوالہ کوڈ:")) + '</b><div class="upl-code" dir="ltr">' + esc(d.code) + "</div><p>" + esc(X("Please quote this code when you message the clinic. Only the dentist can see your files. They are deleted automatically after " + c.days + " day(s).", "کلینک کو پیغام دیتے وقت یہ کوڈ ضرور لکھیں۔ آپ کی فائلیں صرف ڈاکٹر دیکھ سکتا ہے اور " + c.days + " دن بعد خود بخود ڈیلیٹ ہو جاتی ہیں۔")) + '</p><a class="btn btn-primary" id="upWa" target="_blank" rel="noopener" href="' + esc(wa(d.code)) + '">' + esc(X("Send the code on WhatsApp", "واٹس ایپ پر کوڈ بھیجیں")) + '</a> <button type="button" class="btn btn-outline" id="upAgain">' + esc(X("Add another case", "ایک اور کیس")) + "</button></div></div>"; el.innerHTML = h; var ag = el.querySelector("#upAgain"); ag.onclick = function () { st.done = null; st.files = []; st.consent = false; draw(); }; return; }
      h += '<p class="warn-note"><b>' + esc(X("Your photos are kept for " + c.days + " days and then deleted automatically.", "آپ کی تصاویر " + c.days + " دن رکھی جاتی ہیں، پھر خود بخود ڈیلیٹ ہو جاتی ہیں۔")) + "</b> " + esc(X("Only the clinic’s dentist can open them after logging in. Not for emergencies — please call. Photos help the dentist understand your case; they are not a diagnosis.", "انہیں صرف کلینک کا ڈاکٹر لاگ اِن کر کے کھول سکتا ہے۔ ایمرجنسی کے لیے نہیں — براہِ کرم کال کریں۔ تصاویر ڈاکٹر کو کیس سمجھنے میں مدد دیتی ہیں؛ یہ تشخیص نہیں۔")) + "</p>";
      if (!can) h += '<div class="geo bad upl-off">' + esc(live() ? X("Photo upload is switched off right now.", "تصویر اپ لوڈ فی الحال بند ہے۔") : X("Secure upload is not set up on this website yet.", "اس ویب سائٹ پر محفوظ اپ لوڈ ابھی سیٹ نہیں۔")) + " " + esc(X("You can send the photos directly on WhatsApp instead:", "آپ تصاویر براہِ راست واٹس ایپ پر بھیج سکتے ہیں:")) + "</div>";
      else {
        h += '<label class="upl-drop"><input type="file" id="upFile" accept="image/*,application/pdf" multiple' + (st.files.length >= MAXF ? " disabled" : "") + '><span>＋ ' + esc(X("Choose photos / X-ray / PDF (up to " + MAXF + ")", "تصاویر / ایکسرے / PDF منتخب کریں (زیادہ سے زیادہ " + MAXF + ")")) + '</span></label><small class="muted">' + esc(X("Photos are shrunk automatically on your phone (about 200 KB each). PDF up to 600 KB.", "تصاویر آپ کے فون پر خود چھوٹی ہو جاتی ہیں (تقریباً 200 KB)۔ PDF زیادہ سے زیادہ 600 KB۔")) + "</small>";
        h += '<div class="upl-list">' + st.files.map(function (f, i) { return '<div class="upl-item">' + (f.type === "application/pdf" ? '<span class="pdf">PDF</span>' : '<img alt="" src="' + f.url + '">') + '<div><b>' + esc(f.name) + "</b><br><small>" + kb(f.size) + '</small></div><button type="button" class="btn ghost sm" data-rm="' + i + '" aria-label="' + esc(X("Remove", "ہٹائیں")) + '">✕</button></div>'; }).join("") + "</div>";
        h += '<div class="est-in"><input id="upName" placeholder="' + esc(X("Your name (optional)", "آپ کا نام (اختیاری)")) + '" value="' + esc(st.name) + '" autocomplete="name"><input id="upPhone" inputmode="tel" placeholder="' + esc(X("WhatsApp number (optional)", "واٹس ایپ نمبر (اختیاری)")) + '" value="' + esc(st.phone) + '"><input id="upAge" inputmode="numeric" placeholder="' + esc(X("Age (optional)", "عمر (اختیاری)")) + '" value="' + esc(st.age) + '"></div><textarea id="upProb" rows="2" maxlength="1000" style="width:100%;padding:10px;border:1px solid #bcd3e6;border-radius:10px;font:inherit" placeholder="' + esc(X("What is the problem? (optional)", "مسئلہ کیا ہے؟ (اختیاری)")) + '">' + esc(st.problem) + "</textarea>";
        h += '<div class="upl-hp" aria-hidden="true"><input id="upHp" tabindex="-1" autocomplete="off" placeholder="website"></div>';
        h += '<label class="chk upl-consent"><input type="checkbox" id="upConsent"' + (st.consent ? " checked" : "") + '><span>' + esc(X("I agree that Bashir Dental Clinic stores these photos/documents and the details I typed, only so the dentist can look at my case.", "میں اجازت دیتا/دیتی ہوں کہ بشیر ڈینٹل کلینک یہ تصاویر/دستاویزات اور میری لکھی معلومات صرف ڈاکٹر کے کیس دیکھنے کے لیے محفوظ کرے۔")) + '</span></label><details class="upl-priv"><summary>' + esc(X("What happens to my data?", "میرے ڈیٹا کا کیا ہوتا ہے؟")) + "</summary><ul><li>" + esc(X("Stored: the files you add and the optional details you type (name, WhatsApp, age, problem, estimate).", "محفوظ: آپ کی فائلیں اور اختیاری معلومات (نام، واٹس ایپ، عمر، مسئلہ، تخمینہ)۔")) + "</li><li>" + esc(X("Who can see: only the clinic’s dentist/admin after signing in. Never shown on any public page.", "کون دیکھ سکتا ہے: صرف کلینک کا ڈاکٹر/ایڈمن لاگ اِن کے بعد۔ کسی عوامی صفحے پر نہیں۔")) + "</li><li>" + esc(X("Deleted automatically after " + c.days + " day(s); the dentist may also delete earlier. To ask for deletion sooner, message the clinic on WhatsApp with your reference code.", c.days + " دن بعد خود بخود ڈیلیٹ؛ ڈاکٹر پہلے بھی ڈیلیٹ کر سکتا ہے۔ جلد ڈیلیٹ کروانے کے لیے حوالہ کوڈ کے ساتھ واٹس ایپ پر پیغام کریں۔")) + "</li><li>" + esc(X("Not medical advice and not for emergencies. The dentist decides after examination. Do not upload other people’s photos without permission.", "یہ طبی مشورہ نہیں اور ایمرجنسی کے لیے نہیں۔ معائنے کے بعد ڈاکٹر فیصلہ کرتا ہے۔ کسی اور کی تصویر اجازت کے بغیر اپ لوڈ نہ کریں۔")) + "</li></ul></details>";
        h += '<button type="button" class="btn btn-primary" id="upSend"' + (st.busy ? " disabled" : "") + ">" + esc(st.busy ? X("Uploading…", "اپ لوڈ ہو رہا ہے…") : X("Upload securely", "محفوظ طریقے سے اپ لوڈ کریں")) + "</button>";
      }
      h += '<div class="upl-msg" role="status" aria-live="polite">' + (st.err ? '<span class="err">' + esc(st.err) + "</span>" : esc(st.msg)) + '</div><p style="margin-top:10px"><a class="btn btn-outline" id="upWa2" target="_blank" rel="noopener" href="' + esc(wa("")) + '">💬 ' + esc(X("Send photos on WhatsApp instead", "تصاویر واٹس ایپ پر بھیجیں")) + '</a></p><small class="muted">' + esc(X("(opens WhatsApp — attach the photos in the chat yourself)", "(واٹس ایپ کھلے گا — تصاویر چیٹ میں خود لگائیں)")) + "</small></div>";
      el.innerHTML = h; bind();
    }
    function snap() { var g = function (i) { var x = el.querySelector(i); return x ? x.value : ""; }; if (opts.embedded) { var cc = el.querySelector("#upConsent"); if (cc) st.consent = cc.checked; return; } if (el.querySelector("#upName")) { st.name = g("#upName"); st.phone = g("#upPhone"); st.age = g("#upAge"); st.problem = g("#upProb"); st.consent = el.querySelector("#upConsent").checked; } }
    function bind() {
      var f = el.querySelector("#upFile"); if (!f) return;
      ["#upName", "#upPhone", "#upAge", "#upProb", "#upConsent"].forEach(function (s) { var x = el.querySelector(s); if (x) x.oninput = x.onchange = snap; });
      f.onchange = function () { snap(); var list = [].slice.call(f.files), room = MAXF - st.files.length; if (list.length > room) { st.err = X("Only " + MAXF + " files are allowed per case.", "ایک کیس میں زیادہ سے زیادہ " + MAXF + " فائلیں۔"); list = list.slice(0, room); } else st.err = ""; st.msg = X("Preparing…", "تیار ہو رہا ہے…"); draw();
        var chain = Promise.resolve(); list.forEach(function (file) { chain = chain.then(function () { return prepare(file).then(function (p) { p.url = p.type === "application/pdf" ? "" : URL.createObjectURL(p.blob); st.files.push(p); }, function (e) { st.err = (st.err ? st.err + " " : "") + ({ pdfbig: X(e.name + " is " + kb(e.size) + " — PDFs must be 600 KB or less. Send it on WhatsApp instead.", e.name + " " + kb(e.size) + " ہے — PDF 600 KB یا کم ہو۔ اسے واٹس ایپ پر بھیجیں۔"), type: X(e.name + ": only photos and PDF files are accepted.", e.name + ": صرف تصاویر اور PDF قبول ہیں۔"), decode: X(e.name + ": this picture could not be read. Try another photo.", e.name + ": یہ تصویر نہیں کھل سکی۔ دوسری آزمائیں۔") }[e.key] || String(e.key)); }); }); });
        chain.then(function () { st.msg = st.files.length ? X("Ready: " + st.files.length + " file(s), " + kb(st.files.reduce(function (a, x) { return a + x.size; }, 0)) + " in total.", "تیار: " + st.files.length + " فائل، کل " + kb(st.files.reduce(function (a, x) { return a + x.size; }, 0)) + "۔") : ""; draw(); }); };
      el.querySelectorAll("[data-rm]").forEach(function (b) { b.onclick = function () { snap(); st.files.splice(+b.dataset.rm, 1); st.msg = ""; draw(); }; });
      var sb = el.querySelector("#upSend"); if (sb) sb.onclick = submit;
      var sh = el.querySelector("#upShare"); if (sh) sh.onclick = function () { snap(); if (api.onShare) api.onShare(); };
    }
    function submit() {
      snap(); st.err = ""; st.msg = "";
      if (el.querySelector("#upHp").value) { st.done = { code: newCode() }; return draw(); }   // honeypot: pretend success, store nothing
      if (!st.files.length) { st.err = X("Please add at least one photo or PDF.", "براہِ کرم کم از کم ایک تصویر یا PDF شامل کریں۔"); return draw(); }
      if (!st.consent) { st.err = X("Please tick the consent box.", "براہِ کرم اجازت کا خانہ ٹک کریں۔"); return draw(); }
      if (recent().length >= 3) { st.err = X("You have already sent 3 cases today. Please use WhatsApp for more.", "آج آپ تین کیس بھیج چکے ہیں۔ مزید کے لیے واٹس ایپ استعمال کریں۔"); return draw(); }
      st.estimate = (opts.estimate && opts.estimate()) || ""; st.busy = true; st.msg = X("Uploading… please wait", "اپ لوڈ ہو رہا ہے… انتظار کریں"); draw();
      runUpload().then(function (code) { st.busy = false; st.done = { code: code }; draw(); }).catch(function (e) { st.busy = false; st.err = upErr(e) + " " + X("Use the WhatsApp button below instead.", "نیچے واٹس ایپ بٹن استعمال کریں۔"); draw(); });
    }
    function upErr(e) { return e.status === 403 ? X("The upload was refused (check your phone’s date and time, or try again later).", "اپ لوڈ قبول نہیں ہوا (فون کی تاریخ/وقت چیک کریں یا بعد میں کوشش کریں)۔") : X("Could not upload (no internet or the service is busy).", "اپ لوڈ نہیں ہو سکا (انٹرنیٹ نہیں یا سروس مصروف)۔"); }
    function runUpload() {
      var code = newCode(), days = cfg().days, tries = 0;
      function attempt(ms) { return send(code, st, ms).catch(function (e) { if (e.status === 403 && tries++ < 1) return attempt(Date.now() + 26 * 3600e3); if (e.status === 409 && tries++ < 3) { code = newCode(); return attempt(ms); } throw e; }); }
      return attempt(Date.now() + days * 864e5 - 30 * 60e3).then(function () { var log = recent(); log.push(Date.now()); LS.s(LOGK, JSON.stringify(log)); return code; });
    }
    /* ---- handle used by the booking form (embedded mode) ---- */
    var api = {
      hasFiles: function () { return st.files.length > 0; }, wantsUpload: function () { snap(); return st.files.length > 0 && !!st.consent && live() && cfg().on; }, count: function () { return st.files.length; },
      upload: function (info) { snap(); info = info || {}; st.name = info.name || ""; st.phone = info.phone || ""; st.age = info.age || ""; st.problem = info.problem || ""; st.estimate = "";
        if (recent().length >= 3) return Promise.reject({ msg: X("You have already sent 3 cases today. Please use the WhatsApp photo button.", "آج آپ تین کیس بھیج چکے ہیں۔ براہِ کرم واٹس ایپ فوٹو بٹن استعمال کریں۔") });
        st.busy = true; st.err = ""; st.msg = X("Uploading photos… please wait", "تصاویر اپ لوڈ ہو رہی ہیں… انتظار کریں"); draw();
        return runUpload().then(function (code) { st.busy = false; st.done = { code: code }; st.msg = ""; draw(); return code; }, function (e) { st.busy = false; st.err = upErr(e); draw(); throw { msg: upErr(e) }; }); },
      files: function () { return st.files.map(function (f) { try { return new File([f.blob], f.name, { type: f.type }); } catch (e) { var b = f.blob; b.name = f.name; return b; } }); },
      clear: function () { st.files = []; st.consent = false; st.msg = ""; st.err = ""; draw(); },
      reset: function () { st.done = null; st.files = []; st.consent = false; st.msg = ""; st.err = ""; draw(); },
      say: function (m, isErr) { if (isErr) { st.err = m; st.msg = ""; } else { st.msg = m; st.err = ""; } draw(); }, code: function () { return st.done ? st.done.code : ""; }, onShare: null
    };
    mount.last = api;
    document.addEventListener("bdc:render", function () { if (!st.busy) { snap(); draw(); } }); draw(); return api;
  }
  window.BDC_UPLOAD = { mount: mount, _compress: compressImage, _prepare: prepare };
  document.addEventListener("bdc:render", function once() { document.removeEventListener("bdc:render", once); [].forEach.call(document.querySelectorAll("[data-upload]"), function (el) { mount(el, { estimate: el.dataset.upload === "estimate" ? function () { try { return BDC_EST.summary(); } catch (e) { return ""; } } : null }); }); });
})();
