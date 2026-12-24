/* BASHIR DENTAL CLINIC — renders the information pages (tips, emergency, first visit, privacy) from extra-data.js. */
(function () {
  var C = window.CLINIC, D = window.BDC_EXTRA, page = document.body.dataset.page;
  function lang() { return BDC.lang(); } function T(o) { return o ? (lang() === "ur" && o.ur ? o.ur : o.en) : ""; } function X(en, ur) { return lang() === "ur" ? ur : en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var q = "", cat = "all";
  function tips(el) {
    var cats = D.tipCats, list = D.tips.filter(function (t) { return (cat === "all" || t.cat === cat) && (!q || (T(t.title) + " " + T(t.body)).toLowerCase().indexOf(q.toLowerCase()) > -1); });
    el.innerHTML = '<div class="tip-tools"><input type="search" id="tipQ" placeholder="' + esc(X("Search tips…", "تلاش کریں…")) + '" value="' + esc(q) + '" aria-label="' + esc(X("Search tips", "تلاش")) + '"></div>' +
      '<div class="chips"><button class="chip' + (cat === "all" ? " on" : "") + '" data-c="all">' + esc(X("All", "سب")) + "</button>" + Object.keys(cats).map(function (k) { return '<button class="chip' + (cat === k ? " on" : "") + '" data-c="' + k + '">' + esc(T(cats[k])) + "</button>"; }).join("") + "</div>" +
      '<div class="tip">' + (list.length ? list.map(function (t) { return "<details" + (q ? " open" : "") + "><summary>" + esc(T(t.title)) + "</summary><p>" + esc(T(t.body)) + "</p></details>"; }).join("") : '<p class="est-empty">' + esc(X("No tips match your search.", "کوئی مضمون نہیں ملا۔")) + "</p>") + "</div>" +
      '<h2 style="margin-top:34px">' + esc(X("Dental words, explained", "دانتوں کی اصطلاحات")) + '</h2><dl class="glossary">' + D.glossary.map(function (g) { return "<dt>" + esc(T(g.k)) + "</dt><dd>" + esc(T(g.v)) + "</dd>"; }).join("") + "</dl>" +
      '<p class="warn-note">' + esc(X("General information only — it does not replace a dentist’s examination.", "یہ صرف عمومی معلومات ہیں — ڈاکٹر کے معائنے کا متبادل نہیں۔")) + "</p>";
    var i = el.querySelector("#tipQ"); i.oninput = function () { q = i.value; var p = i.selectionStart; tips(el); var n = el.querySelector("#tipQ"); n.focus(); n.setSelectionRange(p, p); };
    el.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { cat = b.dataset.c; tips(el); }; });
  }
  function emergency(el) {
    var ph = C.phones[0];
    el.innerHTML = '<div class="callbox"><b>' + esc(X("Call the clinic now", "کلینک کو ابھی کال کریں")) + ': <a href="tel:' + ph.tel + '" dir="ltr">' + esc(ph.label) + '</a></b><p>' + esc(X("Clinic hours are on the Contact page. If you have trouble breathing or swallowing, heavy bleeding that will not stop, or a serious injury to the head or face, go to the nearest hospital emergency department immediately.", "کلینک کے اوقات رابطہ صفحے پر ہیں۔ سانس یا نگلنے میں دشواری، نہ رکنے والا خون یا سر/چہرے پر شدید چوٹ ہو تو فوراً قریبی ہسپتال کی ایمرجنسی پہنچیں۔")) + '</p></div><div class="grid-cards">' +
      D.emergencies.map(function (e) { return '<article class="card"><h3>' + e.icon + " " + esc(T(e.title)) + "</h3><p>" + esc(T(e.steps)) + "</p></article>"; }).join("") + '</div><p class="warn-note">' + esc(X("First-aid guidance only; the website cannot assess your condition. Please call or visit.", "یہ ابتدائی طبی رہنمائی ہے؛ ویب سائٹ آپ کی حالت کا اندازہ نہیں لگا سکتی۔ براہِ کرم کال کریں یا تشریف لائیں۔")) + "</p>";
  }
  function first(el) {
    var f = D.firstVisit;
    el.innerHTML = '<div class="grid-cards"><div><h2>' + esc(X("What to bring / tell us", "کیا ساتھ لائیں / بتائیں")) + '</h2><ul class="checklist">' + f.bring.map(function (b) { return "<li>" + esc(T(b)) + "</li>"; }).join("") + '</ul></div><div><h2>' + esc(X("What happens at the first visit", "پہلی وزٹ میں کیا ہوتا ہے")) + '</h2><ol class="steps">' + f.steps.map(function (b) { return "<li>" + esc(T(b)) + "</li>"; }).join("") + "</ol></div></div>" +
      '<div class="card" style="margin:20px 0"><h3>' + esc(X("Feeling nervous?", "گھبراہٹ ہو رہی ہے؟")) + "</h3><p>" + esc(T(f.nervous)) + '</p></div><div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="contact.html#booking">' + esc(X("Book a visit", "وزٹ بک کریں")) + '</a><button type="button" class="btn btn-outline" id="prn">🖨 ' + esc(X("Print the new-patient form", "نئے مریض کا فارم پرنٹ کریں")) + "</button></div>" +
      '<section class="print-only" id="pform"><h2>' + esc(T(C.name)) + " — " + esc(X("New patient form", "نئے مریض کا فارم")) + "</h2><table style=\"width:100%;border-collapse:collapse\">" + [X("Name", "نام"), X("Age / Gender", "عمر / جنس"), X("Phone / WhatsApp", "فون / واٹس ایپ"), X("City / Address", "شہر / پتہ"), X("Main problem", "اصل مسئلہ"), X("Medicines you take", "جو دوائیں لیتے ہیں"), X("Allergies", "الرجی")].map(function (r) { return '<tr><td style="border:1px solid #888;padding:10px;width:32%">' + esc(r) + '</td><td style="border:1px solid #888;padding:10px">&nbsp;</td></tr>'; }).join("") + "</table><p><b>" + esc(X("Do you have any of these? (tick)", "کیا آپ کو درج ذیل میں سے کوئی ہے؟ (نشان لگائیں)")) + "</b></p><ul style=\"list-style:none;padding:0;columns:2\">" + D.history.map(function (h) { return "<li>☐ " + esc(T(h)) + "</li>"; }).join("") + "</ul><p>" + esc(X("Signature", "دستخط")) + ": ______________________ &nbsp; " + esc(X("Date", "تاریخ")) + ": ____________</p></section>";
    el.querySelector("#prn").onclick = function () { document.body.classList.add("print-form"); window.print(); document.body.classList.remove("print-form"); };
  }
  function run() { document.querySelectorAll("[data-ur]").forEach(function (e) { e.textContent = lang() === "ur" ? e.dataset.ur : e.dataset.en; }); var el = document.getElementById("pageBody"); if (!el || !D) return; if (page === "tips") tips(el); else if (page === "emergency") emergency(el); else if (page === "first") first(el); }
  document.addEventListener("bdc:render", run);
})();
