# Dental-clinic website features — research and decisions

## Honest evidence base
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
