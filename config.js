/* =====================================================================
   BASHIR DENTAL CLINIC — EDIT HERE
   Everything the owner may want to change lives in this one file.
   Edit the text between the quotes, save, and upload. Do not remove commas/brackets.
   Each text has an English (en) and an Urdu (ur) version.
   ===================================================================== */
window.CLINIC = {
  name: { en: "Bashir Dental Clinic", ur: "بشیر ڈینٹل کلینک" },
  tagline: { en: "We make you smile", ur: "ہم آپ کی مسکراہٹ سنوارتے ہیں" },
  // --- Contact ---
  whatsapp: "923070745426",                 // WhatsApp number, international format, digits only
  phones: [ { label: "0307-0745426", tel: "+923070745426" },   // main phone + WhatsApp
            { label: "0300-6180138", tel: "+923006180138" } ], // second phone
  email: "bashirdentalclinic1426@gmail.com",
  address: { en: "Main Highway Road, near Ibrar Petroleum, Faqirwali, District Bahawalnagar",
             ur: "مین ہائی وے روڈ، ابرار پیٹرولیم کے قریب، فقیر والی، ضلع بہاولنگر" },
  // Exact clinic location (Google Plus Code). lat/lng optional: fill them (e.g. "29.2xxxx") once known and they are used instead of the query.
  location: { plusCode: "F28P+F24", address: { en: "F28P+F24, Fort Abbas - Haroonabad Rd, Faqir Wali, Pakistan", ur: "F28P+F24، فورٹ عباس – ہارون آباد روڈ، فقیر والی، پاکستان" }, query: "F28P+F24 Faqir Wali, Pakistan", lat: "", lng: "" },

  // --- Timings (24-hour clock, Pakistan time). Empty [] = closed that day. ---
  // tbc:true on a day shows a "to be confirmed" note on the website (remove it once confirmed).
  hours: {
    Monday:    ["09:00-14:00", "15:30-19:00"],
    Tuesday:   ["09:00-14:00", "15:30-19:00"],
    Wednesday: ["09:00-14:00", "15:30-19:00"],
    Thursday:  ["09:00-14:00", "15:30-19:00"],
    Friday:    [],
    Saturday:  ["09:00-14:00", "15:30-19:00"],
    Sunday:    ["09:00-13:00", "15:30-19:00"]
  },
  hoursTbc: {},   // set a day to true to show a "to be confirmed" note

  // --- Team (dentists + staff). Manage from Website Settings (admin.html) or edit here. ---
  // show.<field>:false hides that field on the website (unverified details stay hidden until confirmed).
  // archived:true = "left the clinic": hidden on the site but kept so it can be restored.
  team: {
    dentists: [
      { id: "d1", archived: false, name: { en: "Dr. Muhammad Waqas Bhutta", ur: "ڈاکٹر محمد وقاص بھٹہ" },   // Urdu spelling: please confirm
        designation: { en: "General Dentist", ur: "جنرل ڈینٹسٹ" },
        qualifications: { en: "BDS", ur: "بی ڈی ایس" },
        pmdc: "", experience: "11", specialities: { en: "", ur: "" },
        bio: { en: "", ur: "" },
        past: { en: ["Ex-House Officer, Punjab Dental Hospital, Lahore", "Ex-Dental Surgeon, THQ Fort Abbas"], ur: ["سابق ہاؤس آفیسر، پنجاب ڈینٹل ہسپتال، لاہور", "سابق ڈینٹل سرجن، ٹی ایچ کیو ہسپتال فورٹ عباس"] },
        languages: "", timings: { en: "", ur: "" }, photo: "", phone: "", note: { en: "A lady doctor is not available at the clinic.", ur: "کلینک میں لیڈی ڈاکٹر دستیاب نہیں ہے۔" },
        // Unverified items are hidden until the owner confirms them (set to true to show):
        show: { designation: true, qualifications: true, pmdc: false, experience: true, specialities: false, bio: false, past: false, languages: false, timings: false, phone: false, note: true } }
    ],
    staff: [
      // position: "before" = shown before the dentists (owner), "after" = after them. phone = optional call/WhatsApp contact.
      { id: "s-khalid", archived: false, position: "before", name: { en: "Dr. Khalid Mahmood", ur: "ڈاکٹر خالد محمود" },
        qualifications: { en: "DHMS", ur: "DHMS" }, designation: { en: "Owner & In-charge (Main Admin)", ur: "مالک اور انچارج" }, bio: { en: "", ur: "" },
        phone: "0300-6180138", photo: "images/team/khalid-mahmood.webp", alt: { en: "Dr. Khalid Mahmood, owner and in-charge of Bashir Dental Clinic", ur: "ڈاکٹر خالد محمود، بشیر ڈینٹل کلینک کے مالک اور انچارج" }, show: true },
      { id: "s-basit", archived: false, position: "after", name: { en: "Abdul Basit", ur: "عبدالباسط" },
        qualifications: { en: "", ur: "" }, designation: { en: "Manager", ur: "مینیجر" }, bio: { en: "", ur: "" },
        phone: "", photo: "images/team/abdul-basit.webp", alt: { en: "Abdul Basit, manager of Bashir Dental Clinic", ur: "عبدالباسط، بشیر ڈینٹل کلینک کے مینیجر" }, show: true }
    ]
  },

  // --- Social links ---
  social: [
    { id: "facebook", label: "Facebook", url: "https://www.facebook.com/BashirDentalclinic" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/bashir.dental.clinic" },
    { id: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@bashir.dental.clinic" },
    { id: "whatsapp", label: "WhatsApp Channel", url: "https://whatsapp.com/channel/0029VbCuzXQ0bIdldxfC1w1w" }
  ],
  googleReview: "https://g.page/r/Cb5t07w7WmiEECE/review",
  googleReviews: "https://www.google.com/search?q=Bashir+Dental+Clinic+Faqirwali+reviews",

  // --- Highlights shown on the home page. Only facts the clinic confirmed are on by default.
  //     ("1000+ patients" must NOT be added until the owner confirms it; 11 years is confirmed.) ---
  highlights: [
    { v: "11+", en: "Years of dental experience", ur: "سال کا دانتوں کے علاج کا تجربہ" },
    { v: "X-Ray", en: "Digital dental X-rays on-site", ur: "کلینک میں ڈیجیٹل ایکسرے" },
    { v: "Rs", en: "Clear price list, no surprises", ur: "واضح ریٹ لسٹ، کوئی چھپا خرچ نہیں" },
    { v: "Same day", en: "Emergency appointments prioritised", ur: "ایمرجنسی کو اسی دن ترجیح" }
  ],

  // --- Service categories (services page + home cards). icon names: tooth, sparkle, braces, root, shield ---
  categories: [
    { icon: "tooth", from: { en: "Filling from Rs 1,000", ur: "فلنگ 1,000 روپے سے" },
      title: { en: "General Dentistry", ur: "جنرل ڈینٹسٹری" },
      text: { en: "Routine exams, cleanings, and preventive care that keeps small issues from becoming big, expensive ones.",
              ur: "معمول کا معائنہ، صفائی اور بچاؤ کا علاج تاکہ چھوٹے مسائل بڑے اور مہنگے نہ بنیں۔" },
      items: { en: ["Dental checkups & digital X-rays", "Scaling & polishing", "Cavity fillings (all types)", "Tooth extractions"],
               ur: ["ڈینٹل چیک اپ اور ڈیجیٹل ایکسرے", "اسکیلنگ اور پالشنگ", "دانتوں کی فلنگ (ہر قسم)", "دانت نکلوانا"] } },
    { icon: "sparkle", from: { en: "Whitening Rs 20,000", ur: "وائٹننگ 20,000 روپے" },
      title: { en: "Cosmetic Dentistry", ur: "کاسمیٹک ڈینٹسٹری" },
      text: { en: "Safe, clinically supervised treatments designed to give you a brighter, more confident smile.",
              ur: "محفوظ اور ماہرانہ نگرانی میں علاج تاکہ آپ کی مسکراہٹ زیادہ روشن اور پراعتماد ہو۔" },
      items: { en: ["Teeth whitening", "Veneers", "Hollywood smile makeovers", "Crown & bridge restorations"],
               ur: ["دانتوں کی وائٹننگ", "وینیئرز", "ہالی وڈ سمائل میک اوور", "کراؤن اور برج"] } },
    { icon: "braces", from: { en: "Braces Rs 60,000 – 80,000", ur: "بریسز 60,000 – 80,000 روپے" },
      title: { en: "Orthodontics", ur: "آرتھوڈانٹکس (بریسز)" },
      text: { en: "Alignment treatment plans for both children and adults, tailored to your bite and budget.",
              ur: "بچوں اور بڑوں کے لیے دانت سیدھے کرنے کا علاج، آپ کے کاٹ اور بجٹ کے مطابق۔" },
      items: { en: ["Fixed metal braces", "Clear aligners", "Retainers & follow-up care", "Bite correction assessments"],
               ur: ["فکسڈ میٹل بریسز", "کلئیر الائنرز", "ریٹینرز اور فالو اپ", "کاٹ کی درستی کا معائنہ"] } },
    { icon: "root", from: { en: "Root canal Rs 4,000", ur: "روٹ کینال 4,000 روپے" },
      title: { en: "Root Canal Treatment", ur: "روٹ کینال علاج" },
      text: { en: "Pain-focused, precise root canal therapy performed with modern rotary instruments — done right the first time.",
              ur: "جدید روٹری آلات سے درد کم سے کم رکھنے والا درست روٹ کینال علاج۔" },
      items: { en: ["Single & multi-visit RCT", "Pain management protocols", "Post-treatment crown placement", "Follow-up monitoring"],
               ur: ["ایک یا ایک سے زیادہ وزٹ میں RCT", "درد کنٹرول کا طریقہ", "علاج کے بعد کراؤن", "فالو اپ نگرانی"] } },
    { icon: "shield", from: { en: "Same-day slots", ur: "اسی دن وقت" },
      title: { en: "Emergency Care", ur: "ایمرجنسی علاج" },
      text: { en: "Sudden pain, a broken tooth, or dental trauma? We prioritise same-day emergency appointments.",
              ur: "اچانک درد، ٹوٹا دانت یا چوٹ؟ ہم اسی دن ایمرجنسی اپائنٹمنٹ کو ترجیح دیتے ہیں۔" },
      items: { en: ["Same-day emergency slots", "Toothache & swelling management", "Broken/chipped tooth repair", "Minor oral surgery"],
               ur: ["اسی دن ایمرجنسی وقت", "دانت درد اور سوجن کا علاج", "ٹوٹے یا چپکے دانت کی مرمت", "معمولی منہ کی سرجری"] } }
  ],

  // --- Also offered (from the clinic price brief) ---
  moreServices: [
    { icon: "tooth", en: "Root canal treatment", ur: "روٹ کینال علاج", d: { en: "Saves a painful or infected tooth so it does not have to be removed.", ur: "درد یا انفیکشن والے دانت کو نکالنے سے بچاتا ہے۔" } },
    { icon: "tooth", en: "Fillings", ur: "فلنگ", d: { en: "Repairs a cavity, including high quality GIC filling.", ur: "کیویٹی کی مرمت، اعلیٰ معیار کی GIC فلنگ سمیت۔" } },
    { icon: "crown", en: "Crowns", ur: "کراؤن", d: { en: "Zirconia, 3D Vita and porcelain fused to metal caps for weak or treated teeth.", ur: "کمزور یا علاج شدہ دانتوں کے لیے زرکونیا، 3D وٹا اور PFM کیپ۔" } },
    { icon: "scale", en: "Scaling and polishing", ur: "اسکیلنگ اور پالشنگ", d: { en: "Removes tartar and stains. Ultrasonic scaling is also available.", ur: "ٹارٹر اور داغ صاف کرتی ہے۔ الٹراسونک اسکیلنگ بھی دستیاب ہے۔" } },
    { icon: "braces", en: "Braces", ur: "بریسز (دانت سیدھے کرنا)", d: { en: "Straightens crooked or crowded teeth.", ur: "ٹیڑھے یا گنجان دانت سیدھے کرتے ہیں۔" } },
    { icon: "extract", en: "Extractions", ur: "دانت نکلوانا", d: { en: "Simple and complicated tooth removal.", ur: "سادہ اور مشکل دانت نکالنا۔" } },
    { icon: "denture", en: "Dentures", ur: "مصنوعی دانت (ڈینچر)", d: { en: "Full and partial sets to replace missing teeth.", ur: "گمشدہ دانتوں کے لیے مکمل اور جزوی سیٹ۔" } },
    { icon: "sparkle", en: "Teeth whitening", ur: "دانتوں کی وائٹننگ", d: { en: "Bleaching with a kit prepared for you.", ur: "آپ کے لیے تیار کردہ کٹ سے بلیچنگ۔" } },
    { icon: "xray", en: "Periapical X-ray", ur: "پیری ایپیکل ایکسرے", d: { en: "Shows the root and bone around a tooth.", ur: "دانت کی جڑ اور ارد گرد کی ہڈی دکھاتا ہے۔" } }
  ],

  // --- Price list (Pakistani rupees). Row: [en, ur, price, optional note-en, optional note-ur, tbc?] ---
  prices: [
    { title: { en: "Root canal and fillings", ur: "روٹ کینال اور فلنگ" }, rows: [
      ["Root canal treatment (RCT)", "روٹ کینال (RCT)", "4,000"],
      ["Filling", "فلنگ", "1,000 – 2,500"],
      ["GIC filling, high quality", "GIC فلنگ، اعلیٰ معیار", "2,000"] ] },
    { title: { en: "Cleaning and whitening", ur: "صفائی اور وائٹننگ" }, rows: [
      ["Scaling with polishing", "اسکیلنگ مع پالشنگ", "4,000"],
      ["Ultrasonic scaling, 3 visits", "الٹراسونک اسکیلنگ، 3 وزٹ", "3,500", "1,500 on the first visit, then 1,000 each", "پہلی وزٹ پر 1,500، پھر 1,000 ہر وزٹ"],
      ["Teeth whitening (bleaching)", "دانتوں کی وائٹننگ (بلیچنگ)", "20,000", "10,000 advance for the kit", "کٹ کے لیے 10,000 ایڈوانس"] ] },
    { title: { en: "Crowns", ur: "کراؤن" }, rows: [
      ["Crown, all types", "کراؤن، ہر قسم", "3,000 – 20,000"],
      ["Zirconia, standard", "زرکونیا، اسٹینڈرڈ", "10,000"],
      ["Zirconia, China block", "زرکونیا، چائنا بلاک", "12,000"],
      ["Zirconia, Korean block", "زرکونیا، کورین بلاک", "15,000"],
      ["Zirconia, German multi-layer", "زرکونیا، جرمن ملٹی لیئر", "20,000"],
      ["3D Vita crown", "3D وٹا کراؤن", "6,000"],
      ["Porcelain fused to metal (PFM)", "پورسلین فیوزڈ ٹو میٹل (PFM)", "6,000"],
      ["3D PFM (Noritake)", "3D PFM (نوریتاکے)", "5,000"] ] },
    { title: { en: "Extractions", ur: "دانت نکلوانا" }, rows: [
      ["Simple extraction", "سادہ ایکسٹریکشن", "1,500"],
      ["Complicated extraction", "مشکل ایکسٹریکشن", "2,000 – 10,000"] ] },
    { title: { en: "Dentures", ur: "ڈینچر" }, rows: [
      ["Full denture, Japanese quality", "مکمل ڈینچر، جاپانی کوالٹی", "50,000"],
      ["Full denture, normal", "مکمل ڈینچر، عام", "35,000"],
      ["Partial denture, per tooth", "جزوی ڈینچر، فی دانت", "1,200 – 1,500"] ] },
    { title: { en: "Braces", ur: "بریسز" }, rows: [
      ["One side, full treatment", "ایک جبڑا، مکمل علاج", "60,000 – 80,000"] ] }
  ],

  // --- Patient reviews (HIDDEN by default: show.reviews=false). The owner must confirm these are genuine
  //     Google reviews before switching them on in Website Settings. ---
  reviews: [
    { name: "Sana R.", text: { en: "I was terrified of root canals until I came here. Dr. Bhutta explained every step and it was completely painless.", ur: "روٹ کینال سے بہت ڈر لگتا تھا، مگر یہاں ڈاکٹر صاحب نے ہر قدم سمجھایا اور بالکل درد نہیں ہوا۔" } },
    { name: "Imran K.", text: { en: "My daughter's braces treatment has been smooth from day one. Friendly staff, never a long wait.", ur: "میری بیٹی کے بریسز کا علاج پہلے دن سے آسان رہا۔ عملہ بہت اچھا ہے، زیادہ انتظار نہیں کرنا پڑتا۔" } },
    { name: "Ayesha M.", text: { en: "Clean clinic, honest pricing, and they call to remind you about appointments. Highly recommend.", ur: "صاف ستھرا کلینک، ایماندار ریٹ، اور اپائنٹمنٹ کی یاد دہانی کال بھی کرتے ہیں۔ بہت سفارش کرتی ہوں۔" } }
  ]
};

/* ---- Visibility switches (also in Website Settings) ---- */
window.CLINIC.show = { reviews: false, highlights: true, facilities: true, treatments: true, videos: true, team: true, comparison: true, implantsComingSoon: false };
/* ---- Videos: per treatment {type:"builtin"|"url", url:""} + general gallery. Empty = built-in animation. ---- */
window.CLINIC.videos = { byTreatment: {}, gallery: [], tiktokFeatured: "" };
/* ---- Home page posters & videos (editable in Website Settings → Posters & videos) ---- */
window.CLINIC.media = {
  posters: [
    { src: "assets/poster.webp", alt: { en: "Bashir Dental Clinic — We make your smile (clinic poster)", ur: "بشیر ڈینٹل کلینک — کلینک کا پوسٹر" }, on: true },
    { src: "assets/poster-profile.webp", alt: { en: "Dr. Muhammad Waqas Bhutta — services, timings and address of Bashir Dental Clinic", ur: "ڈاکٹر محمد وقاص بھٹہ — خدمات، اوقات اور پتہ" }, on: true },
    { src: "assets/poster-services.webp", alt: { en: "Our services: extractions, check-up, digital X-rays, cleaning, crown and bridge, dentures, fillings", ur: "ہماری خدمات" }, on: true }
  ],
  videos: [
    { src: "videos/clinic-1.mp4", poster: "videos/clinic-1.jpg", title: { en: "Clinic video 1", ur: "کلینک ویڈیو 1" }, on: true },
    { src: "videos/clinic-2.mp4", poster: "videos/clinic-2.jpg", title: { en: "Clinic video 2", ur: "کلینک ویڈیو 2" }, on: true }
  ]
};

/* ---- Theme: blue + white, taken from the clinic poster/logo. Change in Website Settings. ---- */
window.CLINIC_THEMES = {
  poster:  { label: { en: "Poster blue (default)", ur: "پوسٹر نیلا (ڈیفالٹ)" }, primary: "#0470B5", secondary: "#0B2A4A", accent: "#F5A31A", bg: "#FFFFFF", text: "#12263A" },
  sky:     { label: { en: "Sky blue", ur: "آسمانی نیلا" },             primary: "#2A8BD6", secondary: "#123B66", accent: "#FF9F1C", bg: "#FFFFFF", text: "#12263A" },
  navy:    { label: { en: "Deep navy", ur: "گہرا نیلا" },               primary: "#1D4E89", secondary: "#0A1F3C", accent: "#F2B134", bg: "#FFFFFF", text: "#0F1E33" },
  teal:    { label: { en: "Blue-teal", ur: "نیلا فیروزی" },             primary: "#0A7E8C", secondary: "#13294B", accent: "#F5A31A", bg: "#FFFFFF", text: "#1B2A3A" },
  green:   { label: { en: "Fresh green", ur: "تازہ سبز" },              primary: "#1E8E5A", secondary: "#0E3B2B", accent: "#F5A31A", bg: "#FFFFFF", text: "#13281F" },
  violet:  { label: { en: "Soft violet", ur: "ہلکا جامنی" },            primary: "#5B5BD6", secondary: "#1E1B4B", accent: "#F59E0B", bg: "#FFFFFF", text: "#1B1A33" }
};
window.CLINIC.theme = Object.assign({ preset: "poster" }, window.CLINIC_THEMES.poster);

/* ---- Staff login (see login.html). geofence = optional "be near the clinic" check (a convenience only; real security is the Firebase sign-in).
        lat/lng = decoded from the Plus Code F28P+F24 (Faqir Wali), verified with the open-location-code algorithm. ---- */
window.CLINIC.staffLogin = { geofence: false, radiusM: 100, maxAccuracyM: 150, lat: 29.4661375, lng: 73.0350781 };

/* ---- Notice bar (top of every page; holiday / timing change / announcement) and emergency banner ---- */
window.CLINIC.notice = { on: false, text: { en: "", ur: "" }, link: "", tone: "info" };       // tone: info | warn
window.CLINIC.closures = [];   // [{from:"2026-03-20", to:"2026-03-23", note:{en:"Closed for Eid", ur:"عید کی چھٹیاں"}}]
window.CLINIC.emergency = { banner: true, text: { en: "Dental emergency? Call now", ur: "دانت کی ایمرجنسی؟ ابھی کال کریں" } };
window.CLINIC.payments = { show: false, text: { en: "", ur: "" } };   // payment methods: fill in only what the clinic really accepts, then switch on
window.CLINIC.features = { quickActions: true, backToTop: true, a11yToolbar: true, share: true, counters: true, finder: true };

/* ---- Layout / design (a "design" = colours + fonts + shapes + hero + header). Changed in Website Settings → Design. ---- */
window.CLINIC.layout = { design: "classic", hero: "split", header: "light", radius: 18, cards: "soft", fontEn: "Poppins", fontUr: "Noto Naskh Arabic",
  order: ["hero", "poster", "slider", "stats", "services", "visit", "finder", "treatments", "txtabs", "facilities", "trust", "videos", "why", "prices", "payplans", "doctor", "timings", "emgcard", "gallery", "beforeafter", "reviews", "faq", "tiptiles", "social", "cta"], hidden: {} };
window.CLINIC_SECTIONS = { hero: "Hero / ہیرو", poster: "Clinic poster / کلینک پوسٹر", stats: "Highlights / نمایاں باتیں", services: "Core services / خدمات", finder: "Problem finder / مسئلہ تلاش", treatments: "Treatments overview / علاج", facilities: "Why choose us / سہولتیں", videos: "Watch how it is done / ویڈیوز",
  why: "Painless dentistry / تعارف", prices: "Prices / ریٹ", doctor: "Dentists / ڈاکٹر", timings: "Timings & map / اوقات", gallery: "Inside the clinic / گیلری", reviews: "Reviews / رائے", faq: "FAQ / سوالات", social: "Follow & review / سوشل", cta: "Booking banner / بکنگ",
  slider: "Picture slider / تصاویر سلائیڈر", visit: "How your visit works / وزٹ کیسے ہوتا ہے", trust: "What to expect (trust badges) / توقعات", txtabs: "Treatment tabs / علاج کی اقسام", beforeafter: "Before & after (sample) / پہلے اور بعد", tiptiles: "Tooth-care tips / دانتوں کے مشورے", payplans: "Pay & plans (needs text in Payments) / ادائیگی", emgcard: "Emergency card / ایمرجنسی" };
window.CLINIC_FONTS = { Poppins: "Poppins:wght@400;500;600;700;800", Nunito: "Nunito:wght@400;600;700;800", "Playfair Display": "Playfair+Display:wght@500;600;700;800", Montserrat: "Montserrat:wght@400;500;600;700;800", Quicksand: "Quicksand:wght@500;600;700", Inter: "Inter:wght@400;500;600;700" };
window.CLINIC_FONTS_UR = { "Noto Naskh Arabic": "Noto+Naskh+Arabic:wght@400;600;700", "Amiri": "Amiri:wght@400;700", "Noto Kufi Arabic": "Noto+Kufi+Arabic:wght@400;600;700", "Noto Nastaliq Urdu": "Noto+Nastaliq+Urdu:wght@400;600;700" };
window.CLINIC_DESIGNS = {
  classic: { label: { en: "Classic Blue (default)", ur: "کلاسک نیلا" }, theme: "poster", layout: { hero: "split", header: "light", radius: 18, cards: "soft", fontEn: "Poppins", fontUr: "Noto Naskh Arabic" } },
  mint:    { label: { en: "Fresh Mint-Blue", ur: "تازہ پودینہ نیلا" }, colors: { primary: "#0B7285", secondary: "#0B3B4F", accent: "#FFB703", bg: "#F5FCFC", text: "#102A33" }, layout: { hero: "center", header: "light", radius: 26, cards: "soft", fontEn: "Nunito", fontUr: "Noto Naskh Arabic" } },
  royal:   { label: { en: "Royal Navy-Gold", ur: "شاہی نیوی گولڈ" }, colors: { primary: "#1B3A6B", secondary: "#0A1730", accent: "#D4A017", bg: "#FFFFFF", text: "#101B30" }, layout: { hero: "image", header: "dark", radius: 6, cards: "outline", fontEn: "Playfair Display", fontUr: "Amiri" } },
  pastel:  { label: { en: "Soft Pastel", ur: "ہلکے پیسٹل رنگ" }, colors: { primary: "#3A5FCD", secondary: "#2D3A63", accent: "#FF8FA3", bg: "#FBFAFF", text: "#27304F" }, layout: { hero: "center", header: "light", radius: 30, cards: "flat", fontEn: "Quicksand", fontUr: "Noto Nastaliq Urdu" } },
  bold:    { label: { en: "Bold Modern", ur: "جدید نمایاں" }, colors: { primary: "#0057FF", secondary: "#0A0A23", accent: "#FFD400", bg: "#FFFFFF", text: "#0A0A23" }, layout: { hero: "split", header: "dark", radius: 10, cards: "outline", fontEn: "Montserrat", fontUr: "Noto Kufi Arabic" } },
  dark:    { label: { en: "Dark", ur: "ڈارک" }, colors: { primary: "#4DB3F5", secondary: "#0B1220", accent: "#F5A31A", bg: "#0F1A2B", text: "#E6EEF7" }, dark: true, layout: { hero: "center", header: "dark", radius: 18, cards: "soft", fontEn: "Inter", fontUr: "Noto Naskh Arabic" } }
};

/* ---- "Build your own estimate" catalogue (estimate.html). Reference prices from the clinic's own price list.
        mode: tooth = patient marks teeth, flat = quantity stepper. open:true = a "from" price (final cost can be higher). Edit in Website Settings → Estimator. ---- */
window.CLINIC.estimator = { on: true,
  disclaimer: { en: "Reference estimate only. The final treatment plan and cost are confirmed by the dentist after examination; prices may go up or down.", ur: "یہ صرف حوالہ تخمینہ ہے۔ حتمی علاج اور خرچ معائنے کے بعد ڈاکٹر طے کرے گا؛ ریٹ کم یا زیادہ ہو سکتے ہیں۔" },
  items: [
    { id: "filling", name: { en: "Filling", ur: "فلنگ" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 1000, max: 2500, visible: true },
    { id: "gic", name: { en: "GIC filling (high quality)", ur: "GIC فلنگ (اعلیٰ معیار)" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 2000, max: 2000, visible: true },
    { id: "rct", name: { en: "Root canal treatment (RCT)", ur: "روٹ کینال (RCT)" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 4000, max: 4000, open: true, visible: true },
    { id: "ext1", name: { en: "Simple extraction", ur: "سادہ ایکسٹریکشن" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 1500, max: 1500, visible: true },
    { id: "ext2", name: { en: "Complicated extraction", ur: "مشکل ایکسٹریکشن" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 2000, max: 10000, visible: true },
    { id: "crown3d", name: { en: "Crown / bridge unit — 3D PFM (Noritake)", ur: "کراؤن / برج یونٹ — 3D PFM (نوریتاکے)" }, unit: { en: "per tooth/unit", ur: "فی دانت/یونٹ" }, mode: "tooth", min: 5000, max: 5000, visible: true },
    { id: "crownvita", name: { en: "Crown / bridge unit — 3D Vita", ur: "کراؤن / برج یونٹ — 3D وٹا" }, unit: { en: "per tooth/unit", ur: "فی دانت/یونٹ" }, mode: "tooth", min: 6000, max: 6000, visible: true },
    { id: "crownpfm", name: { en: "Crown / bridge unit — PFM", ur: "کراؤن / برج یونٹ — PFM" }, unit: { en: "per tooth/unit", ur: "فی دانت/یونٹ" }, mode: "tooth", min: 6000, max: 6000, visible: true },
    { id: "zir", name: { en: "Crown / bridge unit — Zirconia (by block)", ur: "کراؤن / برج یونٹ — زرکونیا (بلاک کے مطابق)" }, unit: { en: "per tooth/unit", ur: "فی دانت/یونٹ" }, mode: "tooth", min: 10000, max: 20000, visible: true },
    { id: "pdent", name: { en: "Partial denture", ur: "جزوی ڈینچر" }, unit: { en: "per tooth", ur: "فی دانت" }, mode: "tooth", min: 1200, max: 1500, visible: true },
    { id: "scale", name: { en: "Scaling with polishing", ur: "اسکیلنگ مع پالشنگ" }, unit: { en: "per session", ur: "فی سیشن" }, mode: "flat", min: 4000, max: 4000, open: true, visible: true },
    { id: "white", name: { en: "Teeth whitening (bleaching)", ur: "دانتوں کی وائٹننگ" }, unit: { en: "per course", ur: "فی کورس" }, mode: "flat", min: 20000, max: 20000, open: true, visible: true },
    { id: "fdent", name: { en: "Full denture", ur: "مکمل ڈینچر" }, unit: { en: "per jaw/set", ur: "فی سیٹ" }, mode: "flat", min: 35000, max: 50000, visible: true },
    { id: "braces", name: { en: "Braces — one jaw, full treatment", ur: "بریسز — ایک جبڑا، مکمل علاج" }, unit: { en: "per jaw", ur: "فی جبڑا" }, mode: "flat", min: 60000, max: 80000, visible: true }
  ] };

/* ---- Patient uploads (photos / X-ray / PDF). retentionDays: 1–7 (the Firestore rules refuse anything longer). Needs the Firebase setup; otherwise only the WhatsApp fallback shows. ---- */
window.CLINIC.uploads = { on: true, retentionDays: 7 };
