# Virtus K1 & Kickboxing website — notes for Claude

Plain static HTML/CSS site hosted on GitHub Pages. No build step: edit the .html files directly.
The site owner is non-technical and edits by asking Claude from the phone app. Keep changes simple.

- Pages: index.html, classes.html, gallery.html, team.html, fighters.html, events.html, social.html, kit.html, massage.html, contact.html
- The header and footer are repeated in every page. When changing the menu, footer, address or hours, change ALL ten pages.
- Colours live as CSS variables at the top of css/style.css (black, red #da4b43 (matches the logo), white, greys).
- Logo files in images/: logo-full.webp + logo-full.png fallback (full logo cut out on a transparent background, sits on the grey-to-black gradient in the home page hero), logo-mark.png (helmet only, header), logo-mark.png is also the footer logo (Wayne wanted it to match the header); logo-badge.png (round white badge) is used on the contact page social cards, apple-touch-icon.png. Favicons (the icon Google shows in search results): /favicon.ico (16/32/48) at site root plus images/favicon-48/96/192.png, all made from logo-mark.png, linked in all ten pages. index.html has JSON-LD (site name + club logo/address) for Google. Site black is pure #000 so the logo images blend in.
- Gallery photos: images/gallery/ (EXIF stripped, auto-rotated, max 1600px). Each photo is a <figure class="photo" data-cat="kids|kotm|grading|family|women|sparring|fight|gym"> with an <img> (width/height attrs set; portrait shots get an object-position style so faces stay in the 4:3 tile). Filter buttons on gallery.html match those categories. squad.jpg is also the home page feature band; fight-night-win.jpg is on the events page; gym-mats.jpg is the classes page header background.
- Coach photos: images/team/. Replace the <span class="initials"> with an <img>.
- Videos: videos/ (H.264 MP4, 720px wide, metadata stripped, faststart) with a poster frame in images/gallery/. In the gallery a video is <figure class="photo video"> with a <video controls playsinline preload="none" poster=...>.
- Events: one <article class="event"> per event. Move finished events to "Past events" (class="event past").
- Resize big phone photos before adding (about 1600px wide, JPEG) so pages load fast.
- Class timetable lives on classes.html (from the club's Facebook timetable poster, Dec 2026; £5 per session, monthly unlimited passes). The short "Class times" tables on index.html and contact.html must match it.
- Social: Facebook https://www.facebook.com/p/Virtus-K1-Kickboxing-61571324046117/ ; Instagram https://www.instagram.com/virtus_k1_kickboxing/ (handle is a best guess, unconfirmed). Footer links on all pages; follow cards on contact.html.
- After changing css/style.css or js/main.js, bump the ?v= number on their links in ALL ten pages so phones don't use an old cached copy.
- Google reviews section on index.html (rating 5.0 from a gym listing, Dec 2026). Quotes go in the commented-out .rev-grid, word for word from real reviews only.
- Club kit page kit.html: one .kit-item per product; photos go in images/kit/ (square crop works best). Prices say "ask at the gym" until Wayne gives real ones.
- Social events page social.html (menu label "Socials"): annual summer BBQ and Christmas party. Photos go in images/social/. No dates yet; never invent them.
- Gallery categories: kotm = Kickboxer of the Month (kids holding trophies), grading = groups holding certificates/belts.
- Student of the Year: Indi (Dec 2026), home page .notice.sotm above Isaac, data-until 2027-01-31; 2 photos in gallery (kotm).
- Student of the Month: home page .notice.sotm feature (photo + text), data-until auto-hides it. Isaac (6), Dec 2026, until 2027-01-15; photo also in gallery (kotm). Swap photo/text for the next one.
- Christmas theme (Dec 2026): js/christmas.js adds snow, twinkling lights under the header red line, Santa hats on the logos and holly. To turn it off set CHRISTMAS_ON = false at the top of that file (one-line change), or remove its <script> line from all eight pages. Bump christmas.js?v= on all pages after editing it.
- Christmas Party 2026 (Sat 19 Dec, Burnley Cricket Club): flyer images/events/christmas-party-flyer.jpg; on events.html (#christmas-party), social.html and a home page .notice. Home notices use data-until="YYYY-MM-DD" (main.js hides them after that day). After the party, move the event to Past events.
- Christmas closure (Sat 19 Dec 2026 to Mon 4 Jan 2027): poster images/events/christmas-closure-poster.jpg; on events.html (#christmas-closure) and a home page .notice, both data-until="2027-01-04" so they hide themselves afterwards. Separate from the party.
- team.html = coaches only; fighters.html = fighters/champions (WKO golds), fight photos. Keep them separate (Wayne asked).
- Fighter photos: images/fighters/. A fighter with details uses <article class="person fighter"> with a .stats-list (Training, Grade, Record, Fave move); fighters without details are simple .card blocks.
- Wayne tried and rejected an embedded Facebook feed on the home page (Dec 2026). Don't re-add it.
- Sports massage page massage.html (menu label "Massage"): Lauren, owner of LB Massage Therapies (logo name; Facebook page "LB Sports Massage" https://www.facebook.com/p/LB-Sports-Massage-61557168005787/, Booksy "LB Massage And Rehabilitation"), works on site at Virtus. Logo images/massage/lb-massage-logo.jpg. Permanent home page .notice.massage (no data-until). Has a Sports vs Deep tissue section (from Lauren's infographic images/massage/sports-vs-deep-tissue.jpg; her logo there reads "LB Sports Massage and Therapy", motto "If it hurts, I can help"). Prices: "ask Lauren" until Wayne sends them; no hours yet; never invent them. The desktop menu now has 10 buttons and was checked to fit on one row at 1201-1920px; re-check if adding another.
