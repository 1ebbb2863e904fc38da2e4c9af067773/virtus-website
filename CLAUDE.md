# Virtus K1 & Kickboxing website — notes for Claude

Plain static HTML/CSS site hosted on GitHub Pages. No build step: edit the .html files directly.
The site owner is non-technical and edits by asking Claude from the phone app. Keep changes simple.

- Pages: index.html, classes.html, gallery.html, team.html, events.html, contact.html
- The header and footer are repeated in every page. When changing the menu, footer, address or hours, change ALL six pages.
- Colours live as CSS variables at the top of css/style.css (black, red #d7141e, white, greys).
- Logo: images/logo.png (600px, hero), images/logo-small.png (header, apple-touch-icon), images/favicon.png. Real club logo, cut to a circle with a transparent outside.
- Gallery photos: images/gallery/. Each photo is a <figure class="photo" data-cat="kids|adults|family|competitions"> with an <img>.
- Coach photos: images/team/. Replace the <span class="initials"> with an <img>.
- Events: one <article class="event"> per event. Move finished events to "Past events" (class="event past").
- Resize big phone photos before adding (about 1600px wide, JPEG) so pages load fast.
- Opening hours appear on index.html, classes.html and contact.html. Keep them in sync.
