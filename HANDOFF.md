# BrightSightEdu — handoff

Read this first after a new chat. Then read [NEXT-PLAN.md](NEXT-PLAN.md) for remaining work.

## What this is

Youth-led myopia / eye-health site, Thai and English. Vite 6, vanilla HTML/CSS/JS, GSAP ScrollTrigger. Not React. Production: [https://brightsight-edu.vercel.app](https://brightsight-edu.vercel.app)

Workspace: `c:\Users\keane\coding projects\brightsight edu website`

Owner email / Instagram: `brightsightedu@gmail.com` / `@brightsightedu`

## How the last session worked

- User wants a **definitive Done / Not done** plus what changed, without being asked.
- After HTML/CSS/JS/public assets change, **deploy production automatically**. Do not wait to be asked. Do not git commit unless asked.
- Deploy command (do **not** pass Vercel `--yes`; that caused “Not authorized”):

```powershell
npx --yes vercel deploy --prod --scope skykeanevi-3721s-projects
```

- Rule file: [`.cursor/rules/deploy-vercel.mdc`](.cursor/rules/deploy-vercel.mdc)
- Vercel project: `brightsight-edu` / `prj_zoxlR7CGRyBIuk9Gn9sU8NddQbY5` / team `skykeanevi-3721s-projects`
- CLI login: `skykeanevi-3721`
- Local Vite: `npm run dev` (port 5173). Form send is **client-side** to Web3Forms, so Vite is enough if `.env.local` has `VITE_WEB3FORMS_ACCESS_KEY`. Do not paste that key into chat.

## Site layout (current live)

Editorial one-page site. Content is bilingual (`data-i18n` + [`src/copy.js`](src/copy.js), `localStorage` key `bse-lang`).

Page order:

1. Sticky header (brand, nav, Thai/EN, **Sign up** pill to `#events`; pill hidden ≤1099px)
2. `#story` — headline, **Sign up + Contact** hero actions, **one full hero photo**, story copy beside it on wide screens
3. `#activities` — two note cards and one wide workshop photo (`workshop-circle.jpg`) filling the photo area. The pastel eye is not in this section.
4. `#events` — "What we've hosted": compact past-event rows (`.past-grid`, two across on desktop, one on phones), newest first: small square thumbnail + tags, title, one line (clamped to 2 lines), date · place. Makers' Fair 2026 at ICS (3–4 Dec 2026, thumbnail from `public/photos/makers-fair-2026.jpg`, click opens full poster); SightTalks × พี่แนะนำน้อง (1 Nov 2026, blue logo tile — the old poster had a sign-up QR and speaker photos, keep it off). Add a new past event by copying one `<article class="past-card">` and adding its strings to `src/copy.js`. No hero announcement pill while nothing is upcoming.
5. `#purpose` — dark full-bleed band
6. `#reach` — schools reached coming-soon card (no counts yet)
7. `#partners` — FTI support card (small logo)
8. `#resources` — Canva brochure card
9. `#contact` only (volunteer form **removed** until a Google Form is ready)
10. `#links` — Instagram, email, brochure
11. `.close` — logo + follow line + mailto/Instagram, **tight under the links** (no extra photo)

**Header nav (hash links):** Story → Activities → Events → Purpose → Our reach → Resources → Contact (`#partners` stays in-page only). Volunteer is off the site for now.

**Photos on the page:** hero `public/photos/eye-blue-crop.jpg`, activities `public/photos/workshop-circle.jpg` (overhead circle of children, wide crop). `eye-pastel-crop.jpg` stays in `public/photos/` and is not in the activities grid. Brochure `/brochure-cover.png`, logos `/logo.png` and `/fti-logo.png`. Unused files still in `public/photos/` (`hallway.jpg`, `boys-overhead.jpg`, `three-boys.jpg`, `circle.jpg`, `girls-close.jpg`) — leave them; they are not in the HTML.

**Hero:** the “At a glance” facts card was **removed**. Hero image uses `object-fit: contain` so the whole picture shows.

**English headings** use capitalize (CSS `text-transform: capitalize` on `h1`, `h2`, nav, kicker, eyebrow) plus title-case copy for phrases like “Our Links”, “At a Glance” was removed with the card.

Breakpoints that matter: `1279`, `1099` (hide header pill), `1024` / `1023` (iPad portrait stacks), `768` / `767` (phone). Tokens in [`src/style.css`](src/style.css): `--paper #f4f7fa`, `--ink #142433`, `--blue #157696`, `--note #f4e38a`, Anuphan, `--radius: 16px`.

## Forms / email (live)

Contact Send message posts from the **browser** to Web3Forms, which emails `brightsightedu@gmail.com`. Volunteer signup is **off the site** until a Google Form is ready.

Web3Forms **free** blocks server-side `POST https://api.web3forms.com/submit` (403 from Vercel `/api/send` and from local Node). Browser POST returns `success: true`. That is why the client sends, not `/api/send`.

```
Form  --POST JSON-->  api.web3forms.com/submit  -->  brightsightedu@gmail.com
```

| File | Role |
|------|------|
| [`src/main.js`](src/main.js) | After validation, `fetch` Web3Forms. Key from `import.meta.env.VITE_WEB3FORMS_ACCESS_KEY` (build-time). Volunteer: hide form, show done. Contact: reset fields, keep form, show done. Failure: `sendFailure` copy. |
| [`src/copy.js`](src/copy.js) | TH/EN `volunteerDone`, `contactPending`, `sendFailure` |
| [`api/send.js`](api/send.js) | Unused by the live forms. Still a server proxy; free plan 403s it. Leave unless asked to delete. |

Vercel env (already set, do not print values):

- `VITE_WEB3FORMS_ACCESS_KEY` — required at **build** so Vite can inline it. Web3Forms treats this access key as public.
- `WEB3FORMS_ACCESS_KEY` — still on Production / Preview / Development for the unused `/api/send` route.

`[hidden] { display: none !important; }` is required so volunteer success actually hides `.sheet` (flex would otherwise keep it visible).

`contactLead` says the message goes to `brightsightedu@gmail.com`.

## Do not

- Do not restore a 3-photo strip, the pastel eye in Activities, or the other unused workshop portraits. Keep `workshop-circle.jpg` as the wide activities photo. The hero keeps `eye-blue-crop.jpg`.
- Do not overlay a card on the hero photo again.
- Do not change palette / Anuphan / invent stats or new copy unless asked.
- Do not paste the Web3Forms key into chat or commit `.env` files. The `VITE_` key is public by Web3Forms design and is baked into the client bundle at build; do not also hardcode a UUID in source.
- Do not git commit unless asked. The repo was initialized when asked.
- Do not use `vercel deploy --yes` (authorization error). Use the deploy command above.
- Do not switch forms back to `/api/send` on the free Web3Forms plan (server POST is blocked).

## Useful files

- [`index.html`](index.html), [`src/style.css`](src/style.css), [`src/copy.js`](src/copy.js), [`src/main.js`](src/main.js)
- [`api/send.js`](api/send.js) — unused live path
- [`redesign-plan.md`](redesign-plan.md) — earlier photo-cut design plan (mostly already built)
- Cursor plan for email: `c:\Users\keane\.cursor\plans\form_email_routing_40a0800d.plan.md`
