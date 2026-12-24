# Settings architecture
`config.js` + `treatments-data.js` hold the built-in defaults. `settings.json` (committed by `admin.html` through the GitHub Contents API) is merged over them by `site.js` (objects deep-merged, arrays replaced; `treatments`/`facilities` merged by `id`). `?preview=1` reads the draft from localStorage instead. The file is plain JSON, so it can be reused by a future Firebase booking phase. The GitHub token is never stored in the repo.

## Owner-confirmed facts (defaults in config.js / treatments-data.js)
Doctor: Dr. Muhammad Waqas Bhutta (ڈاکٹر محمد وقاص بھٹہ), 11 years' experience shown; PMDC hidden; "1000+ patients" and the sample reviews stay hidden/off. Sunday opens 9:00 AM. Prices: 3D PFM (Noritake) Rs 5,000, 3D Vita Rs 6,000. Children's basic care and scaling/gum cleaning offered; implants hidden (optional "coming soon" tile via settings). Social links: see `config.js`.
