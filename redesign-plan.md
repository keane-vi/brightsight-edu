# BrightSightEdu — density & readability redesign

**Goal:** Cut blank space and activity-photo repetition. One hero photo plus functional images (brochure, FTI logo, site logo) only. Text-led sections with a single comfortable reading measure and consistent vertical rhythm. Same editorial look, palette, copy, and bilingual behavior.

**Out of scope for this plan:** No new brand, no illustration system, no copy changes in `src/copy.js` unless builders need to retire unused `alt*` keys (optional cleanup only).

---

## Design intent

| Problem today | Direction |
|---------------|-----------|
| Six similar workshop portraits + a 3-up row | **One** activity photo (`hallway.jpg`) in the hero; no gallery strip |
| Activities + close use tall 4:5 images beside short copy | Activities and close become **text-first**; cards and prose fill width |
| Hero blue panel + portrait photo creates empty height | Shorter hero photo crop; facts card stays readable (stacked below photo on ≤1023px, overlay on ≥1024px) |
| Story prose 2-col at 1024px while hero is wide | **One primary measure** (~40rem) for story, activities intro, partner body, forms; purpose band uses full width but type stays in measure |
| Section padding still feels airy | Tighten `--section-y`, heading gaps, and hero→story spacing |

---

## Photo & asset decisions (exact)

| Asset | Decision |
|-------|----------|
| **`/photos/hallway.jpg`** | **Keep.** Only in-page activity photo. Stays inside `.blue-field` with `.hero-photo`. Adjust CSS to **landscape-friendly crop** (see CSS) so the panel is not a tall empty column. Keep `width="768" height="1024"`, `data-i18n="altHallway"`. |
| **`/photos/girls-floor.jpg`** | **Remove from HTML.** Do not relocate. File may remain in `/photos/` for archival use. |
| **`/photos/boys-overhead.jpg`** | **Remove from HTML** with the entire photo-row section. |
| **`/photos/three-boys.jpg`** | **Remove from HTML** with photo-row. |
| **`/photos/circle.jpg`** | **Remove from HTML** with photo-row. Do not reuse elsewhere. |
| **`/photos/girls-close.jpg`** | **Remove from HTML.** Close block is logo + copy + links only. |
| **`/brochure-cover.png`** | **Keep** on the resources card. Treat as **document thumbnail**, not lifestyle photography—cap width in CSS so the row is not image-dominated. |
| **`/logo.png`** | **Keep** in header (40×40) and close (72×72 or reduce close to 64×64 for less vertical gap—CSS only). |
| **`/fti-logo.png`** | **Keep** in partner card. **Shrink display size** (max-width ~7–9rem) so the card reads as text with a badge, not a half-page square. |

**Count on page after build:** 1 activity photo + 1 brochure + 2 brand logos (site + FTI) = 4 images total (header logo duplicated in close is the same file).

---

## Page order (updated)

1. Header (unchanged structure)
2. **`#story`** — hero + story copy (same section id for skip link)
3. **`#activities`** — heading + two note cards only (no photo)
4. ~~Photo row~~ **deleted**
5. **`#purpose`**
6. **`#partners`** (unchanged id; not in nav but stays)
7. **`#resources`**
8. **`#volunteer` + `#contact`** in `.columns`
9. **`#links`**
10. **`.close`** — no photo

One `h1` (tagline). Section titles remain `h2`.

---

## HTML structure changes (`index.html`)

### 1. Hero / story — minimal markup change

Keep:

```html
<section class="story" id="story">
  <div class="hero">…</div>
  <div class="story-copy">…</div>
</section>
```

Optional semantic tweak (builder choice, not required): wrap `.hero-copy` + `.story-copy` in a single `.story-main` with max-width for alignment—only if it simplifies CSS; do not change i18n nodes.

### 2. Activities — remove photo; simplify grid target

**Delete** the entire `<img class="activity-photo" … girls-floor.jpg>` block (lines ~116–124).

**Resulting structure:**

```html
<section class="activities" id="activities">
  <h2 data-i18n="activitiesTitle">…</h2>
  <div class="cards">
    <p class="card" data-i18n="note1">…</p>
    <p class="card note2" data-i18n="note2">…</p>
  </div>
</section>
```

No wrapper change required if CSS switches `.activities` to a single-column flow.

### 3. Photo row — delete section

**Remove** the whole `<section class="photo-row">…</section>` (three images + `.photo-wrap`).

Do **not** add a carousel, masonry, or 2-up strip in its place.

### 4. Close — remove photo

**Delete** `<img class="close-photo" … girls-close.jpg>`.

**Resulting structure:**

```html
<section class="close">
  <div class="close-copy">
    <img class="close-logo" src="/logo.png" … />
    <p class="follow" data-i18n="follow">…</p>
    <div class="direct direct-end">…</div>
  </div>
</section>
```

### 5. Everything else

- Partner, resources, forms, links: **same nodes and `data-i18n` keys**; only class additions allowed if needed (e.g. `.content-measure` on wrappers—prefer reusing `.story-copy` max-width tokens in CSS instead of new wrappers).
- Forms: keep `novalidate`, ids, honest done/error messages; no `action`, no fetch.

---

## CSS changes (`src/style.css`)

### New / updated tokens (`:root`)

```css
:root {
  /* tighten vertical rhythm (from 3.75rem) */
  --section-y: 3rem;
  --section-y-tight: 2.25rem;
  --measure: 40rem;        /* primary reading width */
  --measure-wide: 48rem;   /* optional: activities card row cap */
  --hero-gap: 1.75rem;
}
```

Adjust in existing breakpoint blocks:

| Breakpoint | `--section-y` | Notes |
|------------|---------------|--------|
| **≥1280** (desktop) | `3rem` | Default above |
| **1024–1279** (laptop) | `2.75rem` | Already partially in `max-width: 1279px` — align to 2.75rem |
| **≤1023** (iPad portrait) | `2.25rem` | Replace 2.5rem if still looser than desktop intent |
| **≤767** (phone) | `2.5rem` | **Reduce from 3.5rem** — phone was increasing padding and adding blank feel |

### Global typography & rhythm

- **`h2`:** change `margin-bottom` from `1rem` to **`0.65rem`**; keep clamp sizes.
- **`h1`:** keep clamp; ensure `margin-bottom` is 0 (rely on `.subtitle` margin).
- **`.story-copy`:** `margin-top: var(--section-y-tight)` (replace `calc(var(--section-y) * 0.65)`).
- Add utility pattern (via grouped selectors, not necessarily a new class):

```css
.story-copy,
.activities,
.partners .partner-copy,
.resources > h2 + .resource-card,
.volunteer,
.contact,
.links-intro {
  max-width: var(--measure-wide);
}

.story-copy .prose,
.lead,
.partner-body,
.purpose-body {
  max-width: var(--measure);
}
```

### Hero & blue field

- **`.hero`:** at **≥1280**, keep 2-column grid; at **1024–1279**, optionally `grid-template-columns: 1fr 1fr` with smaller gap `var(--hero-gap)`.
- **`.hero-photo`:** replace fixed **`aspect-ratio: 4 / 5`** with **`aspect-ratio: 3 / 2`** (or `16 / 10`) and `max-height: 22rem` at ≥1024 so the blue field height tracks copy, not portrait stock dimensions.
- **≥1024px:** keep absolute-positioned `.facts` over photo; ensure `min-height` on `.blue-field` comes from photo + padding, not empty flex stretch (`align-items: start` on grid child if needed).
- **≤1023px:** keep stacked photo + facts; **`aspect-ratio: 16 / 10`**, `max-height: 20rem` (already partially present—apply consistently, remove duplicate tall 4:5 on hero).

### Story prose columns

- **Remove or narrow** 2-column prose at 1024px:
  - In `@media (min-width: 1024px)`, **delete** `.story-copy .prose { column-count: 2; … }` **or** restrict to `@media (min-width: 1280px)` only if product owner wants 2-col on large desktop.
  - **Recommended:** **single column at all widths** for easier Thai/English reading and consistent measure.

### Activities (post-photo removal)

- **Replace** `.activities` grid:

```css
.activities {
  display: block;
  max-width: var(--page);
}

.activities > h2 {
  margin-bottom: 0.75rem;
}

.activities .cards {
  display: grid;
  gap: 0.85rem;
  max-width: var(--measure-wide);
}

@media (min-width: 768px) {
  .activities .cards {
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
}
```

- **Remove** rules targeting `.activity-photo` (or leave unused—prefer delete).
- **`.card`:** reduce padding from `2rem` to **`1.35rem 1.45rem`** and font-size from `1.3rem` to **`1.1rem`** so cards don’t mimic hero headline scale.

### Photo row — delete CSS block

Remove entire sections:

- `.photo-row` and all descendants (including `.landscape` rotation rules)
- Remove `.photo-row` from shared padding selector:

```css
/* was: .story, .activities, .photo-row, … */
.story,
.activities,
.resources,
.columns,
.close {
  …
}
```

- Remove `.photo-row` from `@media (max-width: 1023px)` grid overrides.

### Purpose band

- Keep full-bleed ink background.
- **`.purpose-inner`:** at ≥1024, keep 2-column **text** grid for line + body, but add `max-width: var(--page)` and ensure both columns share the same left edge as story (already centered—verify padding matches `.story`).
- **`.purpose h2`:** `margin-bottom: 0.75rem` (from 1.35rem).
- **`.purpose-line`:** slightly reduce max size on laptop: rely on existing clamp; add `max-width: var(--measure)` when single-column at ≤1023.

### Partners

- **`.partner-card`:** at ≥768, use `grid-template-columns: auto minmax(0, 1fr)` with **`.partner-logo { width: 7.5rem; max-width: 30%; }`**.
- Reduce **`.partner-card` padding** to `1.35rem 1.5rem`.
- **`.partner-line`:** font-size `1.15rem` at all breakpoints (drop 1.3rem desktop).

### Resources (brochure)

- **`.resource-card`:** `grid-template-columns: minmax(0, 9rem) minmax(0, 1fr)` at ≥768 (from 14rem).
- Image stays landscape; card max-width `var(--measure-wide)` centered under section heading.

### Forms & columns

- Keep `.columns` 2-col at ≥1024; stack at ≤1023.
- **`.sheet`:** `max-width: none` inside columns so forms use full column width (still readable within half-page).
- No structural CSS change to fields; verify `.fields` 2-col at ≥768 inside each form.

### Close (no photo)

- **Remove** all `.close-photo` rules including `@media (min-width: 1024px)` grid and `@media (max-width: 1023px)` order/flex rules.
- **`.close`:** block layout, padding `var(--section-y) var(--gutter)`, **`padding-bottom: calc(var(--section-y) * 1.1)`** as page end.
- **`.close-copy`:** `max-width: var(--measure)`; optional `text-align: left` (keep current alignment).
- **`.close-logo`:** `width: 64px; margin-bottom: 0.85rem`.

### Shared image selectors

- Clean **`.story-photo, .activity-photo, .close-photo, …`** group—remove `.activity-photo` and `.close-photo` if unused.

---

## Responsive behavior summary

| Width | Layout expectations |
|-------|---------------------|
| **1440 / 1280** | Hero: copy left, shorter landscape photo + overlaid facts right. Story/activities text within ~40–48rem flow centered in page grid. Activities cards side by side. Purpose 2-col text. Partner logo small left. Brochure compact thumb. Forms 2-up. No close photo. |
| **1024–1279** | Same as desktop; slightly reduced `--section-y` and h1 clamp (existing). |
| **820 / ≤1023** | Hero stacks; facts under photo (no overlay). Single column: activities cards stack if needed below 768. Partner stacked. Resource card may stack image above copy (existing `@767` rule—apply at resource breakpoint or keep). Forms stacked. |
| **390 / ≤767** | Static header (existing). Tighter gutters; no horizontal scroll; hero photo capped height; nav wraps. |

Breakpoints to preserve in CSS: **`1279`**, **`1099`** (header pill), **`1024`**, **`1023`**, **`767`**, **`768`** (activities cards)—align new rules with these rather than inventing new ones.

---

## JavaScript (`src/main.js`)

- **No behavior change** required for forms or language.
- Optional: remove unused alt keys from `copy.js` only if team wants cleanliness (`altGirlsFloor`, `altBoysOverhead`, `altThreeBoys`, `altCircle`, `altGirlsClose`)—**not required** for layout pass.
- GSAP section fades: keep; ensure deleted sections aren’t referenced by selectors.

---

## Do not (builders)

1. **Do not** reintroduce a 3-across or multi-photo activity strip, carousel, or masonry gallery.
2. **Do not** add new activity stock photos or placeholders.
3. **Do not** change palette tokens (`--paper`, `--ink`, `--blue`, `--note`) or switch font away from Anuphan.
4. **Do not** invent statistics, dates, or new copy; keep all `data-i18n` strings as-is.
5. **Do not** wire forms to a backend or imply messages are sent.
6. **Do not** add a second full-bleed photo band or duplicate hero-style blue fields.
7. **Do not** shrink facts card text below readable size on overlay—maintain contrast and padding.
8. **Do not** “fill blank space” with decorative illustrations or icon rows.

---

## Verification checklist

Manual pass after implementation:

- [ ] **Thai / English:** Toggle TH and EN; all visible strings update; `html lang` matches; reload with `localStorage` `bse-lang` = `en` and `th`.
- [ ] **No horizontal scroll** at **1440, 1280, 1024, 820, 390** px viewport widths (check `body` and `main`).
- [ ] **Images on page:** exactly **hallway** (hero), **brochure-cover**, **logo** (header + close), **fti-logo**—no girls-floor, boys-overhead, three-boys, circle, girls-close in DOM.
- [ ] **Photo row section** absent from HTML and CSS.
- [ ] **Hero:** facts readable on blue field at 1280+ (overlay) and stacked at 820/390.
- [ ] **Story:** three paragraphs visible; comfortable line length (~40rem).
- [ ] **Activities:** two cards only; yellow `note2` unchanged.
- [ ] **Purpose:** ink band full width; copy readable.
- [ ] **Partner / resources / links:** unchanged links (mailto, Instagram, Canva).
- [ ] **Volunteer form:** validation, hide form + show `volunteerDone` without network.
- [ ] **Contact form:** validation, show `contactPending`, form stays visible.
- [ ] **Skip link** focuses to `#story`; sticky/static header does not obscure section headings (`scroll-margin` / `scroll-padding-top`).
- [ ] **Focus outlines** visible on interactive elements.

---

## Files touched (implementation phase)

| File | Action |
|------|--------|
| `index.html` | Remove photo-row section, activity photo, close photo |
| `src/style.css` | Tokens, hero crop, activities layout, delete photo-row/close-photo, prose column policy, partner/resource sizing |
| `src/main.js` | Verify no dead selectors (optional) |
| `src/copy.js` | Optional alt key cleanup only |

**Deliverable for this task:** this document only—no deploy, no commit required by planner.
