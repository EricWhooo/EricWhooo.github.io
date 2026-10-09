# Project notes for Claude Code

Personal academic website for Liuyang Bai (CS undergrad, NYU Shanghai). Static HTML/CSS/vanilla JS, deployed with GitHub Pages from the repo root of `USERNAME.github.io`. No build step, no frameworks, no npm. Keep it that way unless the owner asks.

## Layout
- `index.html`: home. Sections in order: masthead (name + portrait), intro (bio, research interest, MS/PhD-seeking note, side card with Chinese name / affiliation / contact), News, Publications (Selected/All switch), Photography preview, footer.
- `photography/index.html`: photo grid with lightbox. No filters (owner removed them on purpose).
- `assets/css/style.css`: all styles. Design tokens are in `:root`.
- `assets/js/photos.js`: the single source of photo data (`file`, `place`, `year`, `featured`, `alt`). The home strip shows the first 4 photos with `featured: true`.
- `assets/js/main.js`: publication switch, home photo strip, "Last updated" from `document.lastModified`.
- `assets/js/gallery.js`: gallery grid + `<dialog>` lightbox (arrow keys, Esc).
- `assets/fonts/`: self-hosted woff2 (Space Grotesk, IBM Plex Mono, Playfair Display). Do not switch to Google Fonts, because they are blocked in mainland China.

## Design rules (agreed with the owner)
- Fonts: Playfair Display 500 for big display headings only; Space Grotesk for body; IBM Plex Mono for labels, dates and links.
- Colors: paper `#F6F2EA`, ink `#1C1B18`, accent oxblood `#540D15`. The surname ("Bai", and the Chinese surname) is always in the accent color (`.surname`).
- Thin 1px ink rules between sections; uppercase mono section labels.
- Publications are ordered by acceptance date, newest first. `data-selected="false"` hides a paper in the Selected view. Currently only FinTrust is non-selected.
- The site has no CV link. Do not add one unless asked.
- The footer keeps "Designed & built with Claude".
- Keep everything accessible: real buttons and links, alt text, 44px touch targets, `prefers-reduced-motion` respected.

## Testing
`python3 -m http.server 8000`, then open http://localhost:8000. Check widths of 1440px and 390px; there should be no horizontal scroll.

## Photos
- Originals live in `assets/photos/` and are git-ignored. `python3 tools/web_photos.py` writes `assets/photos/web/<slug>.jpg` (2000px) and `web/thumb/<slug>.jpg` (900px), strips EXIF/GPS, keeps the ICC profile.
- Grids load thumbs; the lightbox loads the 2000px version.
- Every photo needs an entry in `assets/js/photos.js` with place, year and a real alt text.

## Publications
- Links are `[Paper]` and `[BibTeX]` only (no arXiv label, no Samples/Code unless they really exist).
- arXiv papers link to the arXiv abstract page; BibTeX for them is self-hosted in `assets/bib/`. FinTrust links to the ACL Anthology page and its official `.bib`.
- Cover images in `assets/img/pubs/` are 1200x750. `cvpr.jpg` and `fintrust.jpg` are plain white "Placeholder" images; replace them with real figures when the owner provides them.
