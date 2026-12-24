# Dental-clinic website features — research and decisions

## Round 2 (site-enhance): sites really fetched
**Method, honestly:** 48 real dental / dental-directory URLs were requested from the build container (HTTP GET with a browser User-Agent, 20 s limit). **25 homepages came back (HTTP 200) and their HTML was scanned for feature markers** (WhatsApp links, sticky bars, FAQ/accordion, before/after, reviews, emergency, insurance/finance, online booking, team cards, language switch, schema.org JSON-LD, carousels, video, chat widgets, opening hours). This is an automated marker scan of homepage source, **not a visual review in a browser**, so it shows *what patterns exist*, not how good they look. No text, images or branding were copied.

**Fetched OK (25):** shifa.com.pk (Shifa, PK) · aspendental.com (US) · 1stfamilydental.com (US) · mydentist.co.uk (UK) · pacificdental.com (US) · lakeshoredental.ca (CA; page nearly empty/JS-only, no markers) · deltadental.com (US insurer) · ada.org · mouthhealthy.org (ADA patient site) · 1800dentist.com (US) · nhs.uk find-a-dentist (UK) · dentalhealth.org (UK charity) · dentalcarealliance.com (US) · heartlanddental.com (US) · gentledental.com (US) · dentalcorp.ca (CA) · bupa.com.au (AU) · healthpartners.com.au (AU) · healthwire.pk · marham.pk · oladoc.com (PK directories) · practo.com (IN directory) · clinicspots.com · invisalign.com · rcseng.ac.uk (UK college).
**Blocked (HTTP 403, not read):** bupa.co.uk, colgate.com, clovedental.in, smilemakers.com, zocdoc.com, orthodonticsaustralia.org.au. **No connection / DNS failure (not read):** akuh.pk, dentalcareclinics.pk, smiledirectclub.com, mydentalcare.in, dentalcentre.ae, perfectteeth.com.au, dental-care.ae, dentalsurgeon.pk, smileworks.com.au, dentist.com, aboutsmiles.com, dentalcarealaska.org, castlerockdental.ca, abchealthdental.com, dentist.com.pk, dentalwellness.ae; bluedentalcare.com returned an empty page. **Not covered at all:** UAE clinic sites (none reachable) — so no claim is made about UAE patterns.

**Marker counts across the 25 fetched homepages (24 with any marker):** treatment categories/services menus 22 · reviews/testimonials 19 · FAQ/accordion 18 · online-booking wording 16 · sticky/fixed bar or header 16 · schema.org JSON-LD 16 · carousels/sliders 15 · insurance/financing/payment 13 · emergency 11 · team/dentist cards 10 · WhatsApp link 6 · opening hours 4 · language switch 4 · before/after 3 · video 3 · chat widget 3 · Google rating 2.
Pakistani sites in the set (Shifa, Marham, Healthwire, Oladoc) lean on: sticky booking/call bar, doctor cards with fees, WhatsApp, FAQ, and reviews. Large Western groups lean on: category menus, insurance/finance blocks, team cards, emergency strip, FAQ + schema, carousels.

### What was adopted from this round (all new text is written from scratch, EN + Urdu)
| Pattern (seen on N of 25) | Our version | Where |
|---|---|---|
| Image/hero carousel (15) | Swipe/arrow/dot slider of the clinic's own poster + owner photos; auto-advance only when motion allowed | `home-extras.js` → `slider` |
| "How it works" steps (booking → visit) | 4-step strip: Book → Check-up & X-ray → Plan & price → Treatment & aftercare | `visit` |
| Trust badges | 6 badges that only restate facts already published on this site (no rating/patient-count/PMDC claims) | `trust` |
| Before/after (3) | Slider with a clearly labelled **sample illustration** — real patient photos stay out until consent | `beforeafter` |
| Treatment category menus (22) | Tabs: check-up/cleaning · fillings/RCT · crowns/dentures · braces/whitening · extraction/emergency → links to treatment pages | `txtabs` |
| Patient-education tiles | 4 tip tiles linking to `tips.html` | `tiptiles` |
| Insurance/payment (13) | "Pay & plans" shows **only** text the owner types in Payments; hidden by default; tax note is information-only | `payplans` |
| Emergency (11) | Red emergency card with call button + first-aid link | `emgcard` |
| Swipeable reviews | Review cards become a swipe row on phones (section stays hidden until real reviews exist) | CSS only |
| Smooth scroll / reveal | `scroll-behavior:smooth` only when reduced-motion is off (reveal already existed in `extras.js`) | `home-extras.css` |
Not adopted: live chat widgets (paid/fake), insurance logos, ratings, "1000+ patients" counters, online slot booking (owner: WhatsApp only).

---
# Round 1 notes (earlier, web-search based)


## Honest evidence base (round 1)
The owner asked for 25–30 websites. What was actually done: **about 7 web searches** (global dental-website guides, UK/GOV.UK guidance on showing prices, patient-education libraries, UAE/Dubai bilingual clinics, Pakistan/India directories such as Marham, Healthwire, WhatClinic, and agency "best dental website" round-ups). The results were mostly **vendor/agency blogs and directories, not 25–30 individually inspected clinic sites**; a few named examples (Seattle Sound Dental, Queen Anne Dental Group, North Dallas Family Dental, Blodgett Dental Care, Normandy Dentistry, Cresskill Dental) appeared only as cited examples and were not visited one by one. The Pakistan directory results showed posted consultation fees, online booking and treatment prices, but **no UAE-specific clinic sites were returned**. Treat "seen on N sites" below as "recommended by N independent guides", not a site audit. Further manual review of real clinic sites is still worthwhile.

## Feature table
| Feature | Evidence | Adopted? | Where / why |
|---|---|---|---|
| Online booking | all guides, Marham/Healthwire | **Kept on WhatsApp only** (owner decision: no paid/online slot system) | `contact.html` form → pre-filled WhatsApp + existing Google Sheet; honest "not confirmed yet" notice |
| Emergency info prominent | roundups ("most prominent for patients in pain") | Yes | red strip, `emergency.html` (first-aid + when to go to hospital) |
| Per-treatment pages: what / who / what to expect | guides | Already existed | `treatments.html` |
| New-patient prep + printable form | DentistryIQ (digital better; printable "better than nothing") | Yes, printable only | `first-visit.html` (digital forms would need a server/paid tool) |
| Price transparency | GOV.UK guidance, Marham/WhatClinic show prices | Yes | price tables, print-friendly, estimator ranges |
| Cost estimator | vendor tools; no strong source found | Yes, as **reference range** only | `estimate.html` (+ PDF/WhatsApp) |
| Dentist profiles / real team photos | all guides | Yes (admin editable; unverified fields hidden) | team admin tab |
| Reviews / testimonials | all guides | Built, **hidden until owner confirms real reviews** | `show.reviews` |
| Before/after gallery | marketing articles | **Not added** — needs patient written consent and real photos | slots can be added later |
| Patient-education library, glossary | Smile-Generation-style libraries | Yes | `tips.html` (10 short EN+UR articles, search, categories, glossary) — wording should be checked by the dentist |
| FAQs + FAQ schema | all | Yes (existing FAQ + schema from page) | home |
| Notice / holiday bar | common | Yes, admin editable + closure dates | admin → Notice & extras |
| Open/closed badge | common | Existing | hero |
| Mobile-first, click-to-call, WhatsApp | Pakistan/UAE directories | Yes | mobile bar, quick actions |
| Accessibility (text size, contrast, reduced motion) | guides | Yes | Aa button |
| PWA / offline basics | — | Yes | manifest + service worker (network-first) |
| Privacy & patient rights, complaints route | GOV.UK | Yes (plain summary; owner should review) | `privacy.html` |
| Insurance / financing / payment methods | UAE/US sites | Editable placeholder only | no invented facts |
| Anxious-patient reassurance | guides | Yes | first-visit page |
| Treatment finder ("what bothers you") | vendor "symptom checkers" | Yes, rule-based, non-diagnostic | home |
| Social proof counters | common | Only confirmed numbers, switchable | `features.counters` |
| Live chat / AI chatbot | vendor | **No** (needs paid service; not honest to fake) | rule-based finder/guide instead |
| Online payment, patient portal | US vendors | **No** (paid/server) | — |

## Not done (to be honest)
More photos (free-licence search pages were not reachable from this environment; existing 7 illustrative stock photos remain, credits in `images/CREDITS.md`), hero video/slider, before/after slider, testimonial & team carousels, blog categories beyond tips, drag-and-drop *image slot* replacement beyond the existing Pictures tab.
