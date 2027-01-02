# Remember This — Portfolio Design & Content Rules

Standing preferences to follow whenever adding or editing anything on this portfolio (Achievements, Experience, Projects, About, Hero, Navbar).

---

## 1. Visual Style — No AI-Looking Cards
- Keep cards **editorial, tactile, sharp-cut, and genuinely designed** — like real heavyweight print posters or ruled index/catalog cards, **never** cloned SaaS template cards.
- **Avoid:**
  - Rounded cookie-cutter cards with `border-top: 4px solid ...` stripes
  - Frosted-glass duplicate summary strips (`backdrop-filter: blur(...)`) repeating card numbers
  - Gradient rainbow frame borders, dot-grid trays, conic ceiling spotlights, or mouse-tracking radial glows
  - Glowing dots, neon box-shadows, corner registration ticks, or diagonal hover sheen sweeps
  - Unnecessary `01 / CATEGORY` monospace kickers, decorative little dashes, status pills, or dot-separated tag soup
  - Generic buzzwords or slogans (write plain, direct English in Abhilash's own voice)
- **Instead, do:**
  - Guillotine-cut square edges (`border-radius: 0`), subtle cotton paper grain, crisp flat matte surfaces
  - Distinct poster-stock contrast across cards (e.g., cream `#f1eee5` vs deep cobalt `#1f48c4` + ink `#17191d`) instead of identical cloned templates
  - Oversized confident `Oswald` display numerals carrying the composition
  - Ruled catalog-ledger back side with sharp flat action buttons
- **Site Palette & Fonts:**
  - Core surfaces: clean white `#FAFAFA`, pure black `#000000`, near-black navbar `#0E0E10`
  - Accents: cobalt blue `#2350D8` and orange `#EC6A26`
  - Display headings: `Oswald`
  - Body text: `Inter`
  - Sparse metadata/code only: `IBM Plex Mono`
  - Navbar brand mark: `AB` in `Caveat`

---

## 2. Flip Cards — Proof & Profile Pattern (Achievements & Future Additions)
Whenever adding a new achievement, ranking, hackathon, or certification card:
- **Click the card to flip it in 3D** (accessible keyboard `Enter`/`Space` too).
- **Front face:** logo/mark, key figure or title, short plain label, subtle `Click to flip` cue.
- **Back face:** honest 1–2 line summary, short details line, and explicit action buttons:
  - **`Go to profile ↗`** (when a profile URL exists)
  - **`View proof`** (certificate image, screenshot, or verification link)
- Clicking an action button must **stop propagation** so it opens the link/proof instead of flipping the card.
- Keep the **internal `CardStack` white certificate cards untouched** unless explicitly asked.
- Support `prefers-reduced-motion: reduce`.
- Never invent URLs, rankings, metrics, or proof images — leave placeholders clearly commented in the config block.

---

## 3. Section-Specific Rules When Adding More Items

### Achievements (`achievements-app/achievements.js` + `achievements-app/achievements.css` — pure vanilla, NO React / NO build step!)
- Keep the flat matte black box (`.av-frame` / `.av-tray`) on the cobalt/orange noise gradient background (no splashes).
- Keep the matte fibrous grey torn-paper **`AB` / `HALL OF HONORS`** center-rip reveal strictly inside `#achievements` (no blue/orange line inside the rip; click to open or auto-open after 3s).
- Keep the **`A` → `chievements & Certifications`** title reveal after the paper rips open.
- **3D cylindrical drum scroll:** achievement cards live in `ACHIEVEMENTS` inside `achievements-app/achievements.js` and spin horizontally on the left 3D drum via drag, wheel, arrows, dial ticks, or clicking a side card. **The Certificates column on the right must NEVER scroll.**
- To add a new flip card: append an entry to `ACHIEVEMENTS` in `achievements-app/achievements.js` (supports `variant: 'cream' | 'cobalt' | 'charcoal'`), save, and refresh — **no build step required**.
- To add a new certificate: append an entry to `CERTS` in `achievements-app/achievements.js`.
- Bump `?v=` on `achievements-app/achievements.css` and `achievements-app/achievements.js` in `index.html` after editing.

### Experience (`index.html` `#experience` + `styles.css`)
- Deep black (`#020305`) with a reversed diagonal heavily grained Orange (`#EC6A26`) → white core → Cobalt (`#2350D8`) ribbon (`.exp-bg` + `.exp-ribbon--*` + `.exp-grain`), mirroring About's opposite diagonal.
- Alternating Cream cotton-paper (`#f1eee5`) & deep Cobalt (`#1f48c4`) cards with crisp ink and solid offset screenprint shadows (`7px 7px 0`) — NO dark-on-dark SaaS boxes, NO pills, NO glowing nodes.
- Chronological compact 2-column horizontal split cards beside the live scroll-driven blue/orange timeline rail (free scrolling inside `#experience`, never snaps back to its top).
- Left column: date + unboxed category word (`Education` / `Internship` / `Freelance`) ONLY (no big stat block before the title).
- Right column: **Organization / Company name FIRST** → Role/Degree below → ruled plain unbolded description (no tech tag chips, no bolded buzzwords).

### Projects (`script.js` `projectsData`)
- Keep the white concave 3D carousel (`#projects`).
- Add matching SVG cover artwork in `screenshots/`.
- List only real technologies actually used and real GitHub/demo links (never invent URLs).
- Support `View proof` / live link / repo link cleanly.

---

## 4. Site-Wide Non-Negotiables
- **Navbar:** black torn-paper bar (`#0E0E10`), permanently fixed (never hides or minimizes on scroll), `AB` left, links centered (`Home`, `About`, `Projects`, `Experience`, `Achievements`, `Contact`), 4 profile/resume icons right with Venom canvas tentacles.
- **Hero → About:** full-size sticky hero (`#top`) overlapped by `#about` (never shrink the hero); smooth rAF 50% bidirectional page settle.
- **Keep `backup-before-concave/` untouched** (never modify or delete it).
- **Accuracy:** do not invent facts, coursework, credentials, or URLs. Ask before filling missing details.
