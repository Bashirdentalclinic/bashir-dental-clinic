/* BASHIR DENTAL CLINIC — home-extras: extra home-page sections (slider, how-a-visit-works, trust badges, before/after sample,
   treatment tabs, tooth-care tips, pay & plans, emergency card). Own file so the core pages stay untouched.
   Every section carries data-sec so Admin → Website settings can switch it on/off and reorder it (ids are in CLINIC_SECTIONS).
   All text is English + Urdu. No libraries, no external requests. Nothing here invents facts: it only uses config.js data
   and statements that are already on the site. */
(function () {
  var C = window.CLINIC, doc = document;
  if (!C || !doc.getElementById("main")) return;
  function lang() { return window.BDC ? BDC.lang() : "en"; }
  function X(en, ur) { return lang() === "ur" && ur ? ur : en; }
  function L(o) { return window.BDC ? BDC.L(o) : (o && o.en) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var main = doc.getElementById("main"), timer = null;
  var HE = (C.features || {}).homeExtras || {};   // optional switches, e.g. CLINIC.features.homeExtras = { slider:false }
  function on(k) { return HE[k] !== false; }

  // id → [anchor section it follows in the default order, build function]
  function head(eb, h, p) { return '<div class="section-head"><span class="eyebrow">' + esc(eb) + '</span><div class="smile-arc"></div><h2>' + esc(h) + "</h2>" + (p ? "<p>" + esc(p) + "</p>" : "") + "</div>"; }
  function ph() { return C.phones && C.phones[0] ? C.phones[0] : { tel: "", label: "" }; }

  /* 1 — slider of the clinic's own pictures (poster, services poster, real photos) */
  var SLIDES = [
    { src: "assets/poster-services.webp", en: "Our services: check-up, X-rays, cleaning, fillings, crowns, dentures", ur: "ہماری خدمات: چیک اپ، ایکسرے، صفائی، فلنگ، کراؤن، ڈینچر" },
    { src: "assets/poster-profile.webp", en: "Our dentist, timings and address", ur: "ہمارے ڈاکٹر، اوقات اور پتہ" },
    { src: "images/tx/xray-tablet.webp", en: "Digital X-rays show what the eye cannot see", ur: "ڈیجیٹل ایکسرے وہ دکھاتا ہے جو آنکھ نہیں دیکھ سکتی" },
    { src: "images/tx/scaling-patient.webp", en: "Scaling & polishing keeps gums healthy", ur: "اسکیلنگ اور پالشنگ مسوڑھوں کو صحت مند رکھتی ہے" },
    { src: "images/tx/shade-guide.webp", en: "Fillings and crowns are matched to your tooth shade", ur: "فلنگ اور کراؤن آپ کے دانت کے رنگ سے ملائے جاتے ہیں" }
  ];
  function slider(el) {
    var id = "hxs"; el.innerHTML = '<div class="wrap">' + head(X("Take a look", "ایک نظر دیکھیں"), X("Our clinic at a glance", "ہمارا کلینک ایک نظر میں")) +
      '<div class="hx-slider" role="region" aria-roledescription="carousel" aria-label="' + esc(X("Clinic pictures", "کلینک کی تصاویر")) + '"><div class="hx-track" id="' + id + '" tabindex="0">' +
      SLIDES.map(function (s, i) { return '<figure class="hx-slide" aria-label="' + (i + 1) + "/" + SLIDES.length + '"><img src="' + s.src + '" alt="' + esc(X(s.en, s.ur)) + '" loading="' + (i ? "lazy" : "eager") + '" decoding="async"><figcaption>' + esc(X(s.en, s.ur)) + "</figcaption></figure>"; }).join("") +
      '</div><button type="button" class="hx-nav prev" aria-label="' + esc(X("Previous", "پچھلی")) + '">‹</button><button type="button" class="hx-nav next" aria-label="' + esc(X("Next", "اگلی")) + '">›</button>' +
      '<div class="hx-dots">' + SLIDES.map(function (s, i) { return '<button type="button" aria-label="' + esc(X("Picture ", "تصویر ")) + (i + 1) + '" data-i="' + i + '"></button>'; }).join("") + "</div></div></div>";
    var tr = el.querySelector(".hx-track"), dots = el.querySelectorAll(".hx-dots button"), cur = 0;
    function w() { return tr.clientWidth; }
    function go(i) { cur = (i + SLIDES.length) % SLIDES.length; var r = doc.documentElement.dir === "rtl" ? -1 : 1; tr.scrollTo({ left: r * cur * w(), behavior: reduce ? "auto" : "smooth" }); mark(); }
    function mark() { [].forEach.call(dots, function (d, i) { d.classList.toggle("on", i === cur); d.setAttribute("aria-current", i === cur ? "true" : "false"); }); }
    tr.addEventListener("scroll", function () { var i = Math.round(Math.abs(tr.scrollLeft) / (w() || 1)); if (i !== cur) { cur = i; mark(); } }, { passive: true });
    el.querySelector(".prev").onclick = function () { go(cur - 1); }; el.querySelector(".next").onclick = function () { go(cur + 1); };
    [].forEach.call(dots, function (d) { d.onclick = function () { go(+d.dataset.i); }; });
    tr.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(cur + (doc.documentElement.dir === "rtl" ? -1 : 1)); if (e.key === "ArrowLeft") go(cur + (doc.documentElement.dir === "rtl" ? 1 : -1)); });
    mark();
    // gentle auto-advance, only when motion is allowed, the tab is visible and the user is not interacting
    clearInterval(timer); var paused = false;
    ["pointerdown", "focusin", "mouseenter", "touchstart"].forEach(function (ev) { el.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    if (!reduce) timer = setInterval(function () { if (!paused && !doc.hidden && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0) go(cur + 1); }, 5500);
  }

  /* 2 — how your visit works */
  function visit(el) {
    var S = [
      ["1", X("Book", "بک کریں"), X("Call, WhatsApp or use the booking form. We confirm your slot on WhatsApp.", "کال، واٹس ایپ یا بکنگ فارم۔ آپ کا وقت واٹس ایپ پر کنفرم کیا جاتا ہے۔")],
      ["2", X("Check-up & X-ray", "چیک اپ اور ایکسرے"), X("The dentist examines you and, if needed, takes a digital X-ray on-site.", "ڈاکٹر معائنہ کرتا ہے اور ضرورت ہو تو کلینک میں ڈیجیٹل ایکسرے لیا جاتا ہے۔")],
      ["3", X("Plan & price", "پلان اور ریٹ"), X("We explain the problem, the options and the likely cost in plain words before we start.", "علاج شروع کرنے سے پہلے مسئلہ، آپشنز اور متوقع خرچ آسان لفظوں میں بتایا جاتا ہے۔")],
      ["4", X("Treatment & aftercare", "علاج اور احتیاط"), X("Treatment is done with care, then you get simple aftercare advice.", "علاج احتیاط سے کیا جاتا ہے، پھر بعد کی آسان ہدایات دی جاتی ہیں۔")]];
    el.innerHTML = '<div class="wrap">' + head(X("Simple steps", "آسان مراحل"), X("How your visit works", "آپ کا وزٹ کیسے ہوتا ہے")) + '<ol class="hx-steps">' +
      S.map(function (s) { return '<li class="card"><span class="hx-n" aria-hidden="true">' + s[0] + "</span><h3>" + esc(s[1]) + "</h3><p>" + esc(s[2]) + "</p></li>"; }).join("") + '</ol><p class="center" style="margin-top:20px"><a class="btn btn-primary" href="first-visit.html">' + esc(X("First-visit guide", "پہلے وزٹ کی رہنمائی")) + "</a></p></div>";
  }

  /* 3 — trust badges: only statements already published elsewhere on this site */
  function trust(el) {
    var B = [["🩻", X("Digital X-rays on-site", "کلینک میں ڈیجیٹل ایکسرے"), X("Same visit, no extra trip.", "اسی وزٹ میں، الگ چکر نہیں۔")],
      ["💬", X("Plain-language plans", "آسان زبان میں پلان"), X("Explained before we start.", "شروع کرنے سے پہلے سمجھایا جاتا ہے۔")],
      ["🧾", X("Price list you can read", "ریٹ لسٹ جو آپ پڑھ سکتے ہیں"), X("Final cost confirmed after check-up.", "حتمی خرچ چیک اپ کے بعد۔")],
      ["🚑", X("Same-day emergency slots", "اسی دن ایمرجنسی وقت"), X("During clinic hours.", "کلینک کے اوقات میں۔")],
      ["👨‍👩‍👧", X("Care for the whole family", "پورے خاندان کی دیکھ بھال"), X("Children to seniors.", "بچوں سے بزرگوں تک۔")],
      ["🗓️", X("Open six days a week", "ہفتے میں چھ دن"), X("Closed on Friday.", "جمعہ بند۔")]];
    el.innerHTML = '<div class="wrap">' + head(X("Why patients choose us", "مریض ہمیں کیوں چنتے ہیں"), X("What you can expect", "آپ کیا توقع رکھ سکتے ہیں")) +
      '<ul class="hx-trust">' + B.map(function (b) { return '<li><span class="hx-ic" aria-hidden="true">' + b[0] + "</span><b>" + esc(b[1]) + "</b><small>" + esc(b[2]) + "</small></li>"; }).join("") + "</ul></div>";
  }

  /* 4 — before / after slider with a SAMPLE illustration (no real patient photos without consent) */
  function ba(el) {
    function row(after) { var g = ""; for (var i = 0; i < 7; i++) { var x = 20 + i * 52; g += after ? '<rect x="' + x + '" y="30" width="44" height="64" rx="20" fill="#fff" stroke="#0470B5" stroke-width="2"/>' : '<rect x="' + x + '" y="30" width="44" height="64" rx="20" fill="' + (i % 3 === 1 ? "#C9A24A" : "#E2CE8E") + '" stroke="#8a6d1c" stroke-width="2"/>'; } return '<svg viewBox="0 0 400 124" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' + g + "</svg>"; }
    el.innerHTML = '<div class="wrap">' + head(X("See the difference", "فرق دیکھیں"), X("Before & after — sample", "پہلے اور بعد — نمونہ"), X("Drag the slider. This is a sample illustration of cleaning/whitening — not a real patient. Results vary.", "سلائیڈر کھینچیں۔ یہ صفائی/وائٹننگ کی نمونہ تصویر ہے — کسی اصل مریض کی نہیں۔ نتائج مختلف ہو سکتے ہیں۔")) +
      '<div class="hx-ba"><div class="hx-ba-b">' + row(false) + '</div><div class="hx-ba-a">' + row(true) + '</div><span class="tagb l">' + esc(X("Before", "پہلے")) + '</span><span class="tagb r">' + esc(X("After", "بعد")) + '</span><input type="range" min="0" max="100" value="50" aria-label="' + esc(X("Compare before and after", "پہلے اور بعد کا موازنہ")) + '"></div>' +
      '<p class="sample-note">' + esc(X("Sample illustration — not a real patient.", "نمونہ تصویر — اصل مریض نہیں۔")) + "</p></div>";
    var b = el.querySelector(".hx-ba"), r = b.querySelector("input"), a = b.querySelector(".hx-ba-a"), rtl = doc.documentElement.dir === "rtl";
    function set() { var v = +r.value; a.style.clipPath = rtl ? "inset(0 " + v + "% 0 0)" : "inset(0 0 0 " + v + "%)"; } r.oninput = set; set();
  }

  /* 5 — treatment category tabs (uses the treatments already on the site) */
  var CATS = [["care", "Check-up & cleaning", "چیک اپ اور صفائی", ["checkup", "scaling", "gum"]], ["fix", "Fillings & root canal", "فلنگ اور روٹ کینال", ["filling", "rct"]],
    ["rep", "Crowns & dentures", "کراؤن اور ڈینچر", ["crown", "dentures", "veneers"]], ["smile", "Braces & whitening", "بریسز اور وائٹننگ", ["braces", "whitening", "kids"]], ["urg", "Extraction & emergency", "ایکسٹریکشن اور ایمرجنسی", ["extraction", "emergency"]]];
  function tabs(el) {
    var T = (C.treatments || []).filter(function (x) { return x.show !== false && !x.comingSoon; }); if (!T.length) { el.hidden = true; return; }
    var sel = el.dataset.sel || CATS[0][0];
    function tx(id) { return T.filter(function (x) { return x.id === id; })[0]; }
    el.innerHTML = '<div class="wrap">' + head(X("Treatments", "علاج"), X("Find your treatment", "اپنا علاج تلاش کریں")) + '<div class="hx-tabs" role="tablist">' +
      CATS.map(function (c) { return '<button type="button" role="tab" id="hxt-' + c[0] + '" aria-selected="' + (c[0] === sel) + '" data-c="' + c[0] + '">' + esc(X(c[1], c[2])) + "</button>"; }).join("") + '</div><div class="hx-panel" role="tabpanel" aria-live="polite">' +
      CATS.filter(function (c) { return c[0] === sel; }).map(function (c) { return c[3].map(tx).filter(Boolean).map(function (x) { return '<a class="card hx-tx" href="treatments.html#' + x.id + '"><b>' + esc(L(x.title)) + "</b><small>" + esc(String(L(x.summary) || "").split(/[.۔]/)[0]) + "</small><span>" + esc(X("Learn more", "مزید جانیں")) + " →</span></a>"; }).join(""); }).join("") + "</div></div>";
    el.onclick = function (e) { var b = e.target.closest("[data-c]"); if (b) { el.dataset.sel = b.dataset.c; tabs(el); var n = el.querySelector('[data-c="' + b.dataset.c + '"]'); if (n) n.focus(); } };
  }

  /* 6 — tooth-care tip tiles (from extra-data.js) */
  function tips(el) {
    var P = (window.BDC_EXTRA && BDC_EXTRA.tips || []).slice(0, 4); if (!P.length) { el.hidden = true; return; }
    el.innerHTML = '<div class="wrap">' + head(X("Tooth-care tips", "دانتوں کی دیکھ بھال"), X("Small habits, healthy teeth", "چھوٹی عادتیں، صحت مند دانت")) + '<div class="hx-tips">' +
      P.map(function (p) { return '<a class="card hx-tip" href="tips.html#' + esc(p.id) + '"><b>' + esc(L(p.title)) + "</b><small>" + esc(String(L(p.body) || "").split(/[.۔]/)[0]) + ".</small></a>"; }).join("") + '</div><p class="center" style="margin-top:18px"><a class="btn btn-outline" href="tips.html">' + esc(X("All tips", "تمام مشورے")) + "</a></p></div>";
  }

  /* 7 — pay & plans: ONLY the clinic's own text (CLINIC.payments, edited in admin) — hidden until the owner fills it in */
  function pay(el) {
    var p = C.payments || {}, txt = L(p.text);
    if (!p.show || !txt) { el.hidden = true; el.dataset.forceHide = "1"; return; } el.hidden = false; el.dataset.forceHide = "0";
    el.innerHTML = '<div class="wrap">' + head(X("Payments", "ادائیگی"), X("Pay & plans", "ادائیگی اور سہولت")) + '<div class="card hx-pay"><p>' + esc(txt) + "</p><small>" +
      esc(X("Payment methods and any instalment plan are agreed with the clinic before treatment. Any tax or receipt information here is for information only.", "ادائیگی کے طریقے اور قسطوں کی سہولت علاج سے پہلے کلینک سے طے کی جاتی ہے۔ ٹیکس یا رسید کی معلومات صرف آگاہی کے لیے ہیں۔")) + "</small></div></div>";
  }

  /* 8 — emergency card */
  function emg(el) {
    var P = ph(), e = (C.emergency || {});
    el.innerHTML = '<div class="wrap"><div class="hx-emg"><div><span class="hx-ic" aria-hidden="true">🚑</span><h2>' + esc(X("Toothache or an emergency?", "دانت میں درد یا ایمرجنسی؟")) + "</h2><p>" + esc(L(e.text) || X("We prioritise same-day emergency appointments during clinic hours.", "کلینک کے اوقات میں اسی دن ایمرجنسی وقت کو ترجیح دی جاتی ہے۔")) + '</p></div><div class="hx-emg-a"><a class="btn btn-accent" href="tel:' + esc(P.tel) + '">📞 <bdi dir="ltr">' + esc(P.label) + '</bdi></a><a class="btn btn-outline" href="emergency.html">' + esc(X("What to do", "کیا کریں")) + "</a></div></div></div>";
  }

  // id, anchor (the default-order neighbour it sits after), build fn, class
  var DEF = [["slider", "poster", slider, "hx"], ["visit", "services", visit, "hx bg-paper"], ["trust", "facilities", trust, "hx"], ["txtabs", "treatments", tabs, "hx"],
    ["beforeafter", "gallery", ba, "hx bg-mint"], ["tiptiles", "faq", tips, "hx bg-paper"], ["payplans", "prices", pay, "hx"], ["emgcard", "timings", emg, "hx"]];

  var PAGE = doc.body.getAttribute("data-page") || "";
  var ONLY = { about: ["trust", "visit", "emgcard"], gallery: ["slider", "beforeafter"] };   // index shows all; about/gallery get a few
  var ATTR = PAGE === "index" ? "data-sec" : "data-hx";   // only the home page uses the admin section engine
  function build() {
    DEF.forEach(function (d) {
      if (ONLY[PAGE] && ONLY[PAGE].indexOf(d[0]) < 0) return;
      var el = main.querySelector("[" + ATTR + '="' + d[0] + '"]');
      if (!on(d[0])) { if (el) { el.hidden = true; el.dataset.forceHide = "1"; } return; }
      if (!el) { el = doc.createElement("section"); el.setAttribute(ATTR, d[0]); el.className = d[3]; el.id = "hx-" + d[0]; var a = PAGE === "index" ? main.querySelector('[data-sec="' + d[1] + '"]') : null;
        if (a) main.insertBefore(el, a.nextSibling); else if (PAGE === "index") main.appendChild(el); else main.insertBefore(el, main.lastElementChild); }
      d[2](el);
    });
    // a saved layout from before these sections existed does not list them: sit each one next to its anchor instead of at the very end
    if (PAGE === "index") setTimeout(function () { DEF.forEach(function (d) { var el = main.querySelector('[data-sec="' + d[0] + '"]'), a = main.querySelector('[data-sec="' + d[1] + '"]'); if (el && a && el.style.order === "99") el.style.order = a.style.order; }); }, 0);
  }
  doc.addEventListener("bdc:render", build);
})();
