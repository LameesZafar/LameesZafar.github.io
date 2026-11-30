# Lamees Zafar: Portfolio

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it can be hosted anywhere (Netlify, Vercel, GitHub Pages or Cloudflare Pages).

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Fonts

All from Google Fonts: **DM Serif Display** (headlines), **Space Grotesk** (body and UI), **Inter** (section labels), **JetBrains Mono** (small caps labels).

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Home: live Islamabad sky hero, intro, work tiles, experience, reviews, contact |
| `about.html` | What I do, numbers, why teams like working with me, toolkit, background, off the clock |
| `work/*.html` | Case studies: GAIA Health, ImagineArt, StableStakes |
| `assets/css/style.css` | All styles. Colours and fonts are tokens at the top |
| `assets/js/sky.js` | Hero sky that follows real Islamabad time; drag the sun or moon to change it |
| `assets/js/main.js` | Scroll reveals, work-tile grow-in, reviews marquee, footer stars, copy email, lightbox, case study contents |
| `assets/img/` | Case study images cropped from the PDF; `assets/img/tiles/` holds the device screens for the work tiles |
| `assets/logos/` | **Placeholder** logos (see below) |

## Swapping in real logos

Every logo is a placeholder SVG. Replace each file with the real logo **using the same filename** and the site updates everywhere.

- `assets/logos/companies/`: `d4-interactive.png`, `salik-labs.svg`, `vyro.jpg`, `bloom-designs.jpg` (all real now)
- `assets/logos/tools/`: `figma.svg`, `framer.svg`, `miro.svg`, `canva.svg`, `xd.svg` (Adobe XD), `blender.svg`, `unity.svg`, `html-css.svg`, `react.svg`

Keep the Adobe XD file named `xd.svg`. Ad blockers block any URL containing "adobe".

Square SVGs work best (they're shown at 26–56px with rounded corners).

## Before publishing

- [ ] About page "Off the clock" section: fill the three "Coming soon" slots.

- [ ] Add real logos (above).
- [ ] Replace the 4 placeholder reviews in `index.html` (search `PLACEHOLDER`), then remove the `placeholder` class and the note under them.
- [ ] Replace the "Landing pages @ D4" tile once that case study exists (or remove it).
- [ ] Replace `assets/Lamees-Zafar-Resume.pdf`. The current one lists Salik Labs as "Present", has no D4 role and shows your phone number.
- [ ] After editing CSS or JS, bump `?v=5` to `?v=6` in the HTML so browsers load the new files.

## Numbers to double-check

- ImagineArt: the PDF says "+$20M monthly recurring revenue" but also "$1M monthly revenue goal". The site uses $1M only.
- ImagineArt: the Discord size is given as 60K+, 65K+ and 350K+. The site uses 60K+ when you joined and 350K+ today.
- StableStakes: the duration is 2.5 years, but the résumé's freelance period is Nov 2022 to Mar 2024.
