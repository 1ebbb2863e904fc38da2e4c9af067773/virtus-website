# Virtus K1 & Kickboxing website — notes for Claude

Plain static HTML/CSS site hosted on GitHub Pages. No build step: edit the .html files directly.
The site owner is non-technical and edits by asking Claude from the phone app. Keep changes simple.

- Pages: index.html, classes.html, gallery.html, team.html, events.html, contact.html
- The header and footer are repeated in every page. When changing the menu, footer, address or hours, change ALL six pages.
- Colours live as CSS variables at the top of css/style.css (black, red #da4b43 (matches the logo), white, greys).
- Logo files in images/: logo-full.jpg (full logo on black, home page hero), logo-mark.png (helmet only, header), logo-badge.png (round white badge, footer), favicon.png, apple-touch-icon.png. Site black is pure #000 so the logo images blend in.
- Gallery photos: images/gallery/ (EXIF stripped, auto-rotated, max 1600px). Each photo is a <figure class="photo" data-cat="..."> with an <img> (width/height attrs set). Real photos so far: gym-mats.jpg, class-session.jpg (used on home, gallery; gym-mats is also the classes page header background). Gallery filter buttons removed until there are enough photos.
- Coach photos: images/team/. Replace the <span class="initials"> with an <img>.
- Events: one <article class="event"> per event. Move finished events to "Past events" (class="event past").
- Resize big phone photos before adding (about 1600px wide, JPEG) so pages load fast.
- Opening hours appear on index.html, classes.html and contact.html. Keep them in sync.
- After changing css/style.css or js/main.js, bump the ?v= number on their links in ALL six pages so phones don't use an old cached copy.
