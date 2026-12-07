# Virtus K1 & Kickboxing website — notes for Claude

Plain static HTML/CSS site hosted on GitHub Pages. No build step: edit the .html files directly.
The site owner is non-technical and edits by asking Claude from the phone app. Keep changes simple.

- Pages: index.html, classes.html, gallery.html, team.html, events.html, contact.html
- The header and footer are repeated in every page. When changing the menu, footer, address or hours, change ALL six pages.
- Colours live as CSS variables at the top of css/style.css (black, red #da4b43 (matches the logo), white, greys).
- Logo files in images/: logo-full.webp + logo-full.png fallback (full logo cut out on a transparent background, sits on the grey-to-black gradient in the home page hero), logo-mark.png (helmet only, header), logo-badge.png (round white badge, footer), favicon.png, apple-touch-icon.png. Site black is pure #000 so the logo images blend in.
- Gallery photos: images/gallery/ (EXIF stripped, auto-rotated, max 1600px). Each photo is a <figure class="photo" data-cat="kids|family|women|fight|gym"> with an <img> (width/height attrs set; portrait shots get an object-position style so faces stay in the 4:3 tile). Filter buttons on gallery.html match those categories. squad.jpg is also the home page feature band; fight-night-win.jpg is on the events page; gym-mats.jpg is the classes page header background.
- Coach photos: images/team/. Replace the <span class="initials"> with an <img>.
- Videos: videos/ (H.264 MP4, 720px wide, metadata stripped, faststart) with a poster frame in images/gallery/. In the gallery a video is <figure class="photo video"> with a <video controls playsinline preload="none" poster=...>.
- Events: one <article class="event"> per event. Move finished events to "Past events" (class="event past").
- Resize big phone photos before adding (about 1600px wide, JPEG) so pages load fast.
- Opening hours appear on index.html, classes.html and contact.html. Keep them in sync.
- After changing css/style.css or js/main.js, bump the ?v= number on their links in ALL six pages so phones don't use an old cached copy.
