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
  mapsLink: "https://maps.google.com/maps?cid=9540975023201938878",
  mapsEmbed: "https://www.google.com/maps?q=Bashir+Dental+Clinic+Main+Highway+Road+Faqirwali&output=embed",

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
  hoursTbc: { Sunday: true },   // Sunday morning time still to be confirmed by the owner

  // --- Dentist ---
  doctor: {
    name: { en: "Dr. Muhammad Waqas Bhutta", ur: "ڈاکٹر محمد وقاص بھٹہ" },
    title: { en: "BDS · General Dentist", ur: "بی ڈی ایس · جنرل ڈینٹسٹ" },
    experience: { en: "11 years of clinical experience", ur: "11 سال کا کلینیکل تجربہ" },  // to be confirmed by owner
    past: { en: ["Ex-House Officer, Punjab Dental Hospital, Lahore", "Ex-Dental Surgeon, THQ Fort Abbas",
                 "Root canal treatment, crowns, veneers and Hollywood smile makeovers"],
            ur: ["سابق ہاؤس آفیسر، پنجاب ڈینٹل ہسپتال، لاہور", "سابق ڈینٹل سرجن، ٹی ایچ کیو ہسپتال فورٹ عباس",
                 "روٹ کینال، کراؤن، وینیئر اور ہالی وڈ سمائل میں مہارت"] },
    pmdc: "TO BE CONFIRMED",   // put the PMDC registration number here, or "" to hide the line
    ladyDoctor: { en: "A lady doctor is not available at the clinic.", ur: "کلینک میں لیڈی ڈاکٹر دستیاب نہیں ہے۔" }
  },

  // --- Social links ---
  social: [
    { id: "facebook", label: "Facebook", url: "https://www.facebook.com/share/1KTYUJhgrw/" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/bashir.dental.clinic" },
    { id: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@bashir.dental.clinic" },
    { id: "whatsapp", label: "WhatsApp Channel", url: "https://whatsapp.com/channel/0029VbCuzXQ0bIdldxfC1w1w" }
  ],
  googleReview: "https://g.page/r/Cb5t07w7WmiEECE/review",
  googleReviews: "https://www.google.com/search?q=Bashir+Dental+Clinic+Faqirwali+reviews",

  // --- Highlights shown on the home page (value, label) ---
  highlights: [
    { v: "11+", en: "Years clinical experience", ur: "سال کا کلینیکل تجربہ" },
    { v: "1000+", en: "Happy patients treated", ur: "مطمئن مریضوں کا علاج" },
    { v: "X-Ray", en: "Digital dental X-rays on-site", ur: "کلینک میں ڈیجیٹل ایکسرے" },
    { v: "Rs", en: "Clear price list, no surprises", ur: "واضح ریٹ لسٹ، کوئی چھپا خرچ نہیں" }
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
      ["3D PFM (Noritake)", "3D PFM (نوریتاکے)", "5,000", "", "", true] ] },   // true = price still to be confirmed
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

  // --- Patient reviews shown on the home page. The owner must confirm these are genuine Google reviews;
  //     delete the lines below (or set the array to []) to hide the section. ---
  reviews: [
    { name: "Sana R.", text: { en: "I was terrified of root canals until I came here. Dr. Bhutta explained every step and it was completely painless.", ur: "روٹ کینال سے بہت ڈر لگتا تھا، مگر یہاں ڈاکٹر صاحب نے ہر قدم سمجھایا اور بالکل درد نہیں ہوا۔" } },
    { name: "Imran K.", text: { en: "My daughter's braces treatment has been smooth from day one. Friendly staff, never a long wait.", ur: "میری بیٹی کے بریسز کا علاج پہلے دن سے آسان رہا۔ عملہ بہت اچھا ہے، زیادہ انتظار نہیں کرنا پڑتا۔" } },
    { name: "Ayesha M.", text: { en: "Clean clinic, honest pricing, and they call to remind you about appointments. Highly recommend.", ur: "صاف ستھرا کلینک، ایماندار ریٹ، اور اپائنٹمنٹ کی یاد دہانی کال بھی کرتے ہیں۔ بہت سفارش کرتی ہوں۔" } }
  ]
};
