# Meraki Health Solution: Static Website

A responsive, accessible, multi-page static site for **Meraki Health Solution Pvt. Ltd**
(home health care, Kathmandu valley), built to be rebuilt in **Elementor on WordPress**.

All copy and imagery is taken from the existing site at `merakihealthsolution.com`.

---

## 1. Folder structure

```
site/
├── index.html                      Home
├── about.html                      About Us (mission, vision, values, team)
├── leadership.html                 Dr. Ohmar Man Pradhan, Executive Chairman
├── services.html                   Services overview
├── service-nursing-care.html       ┐
├── service-geriatric-care.html     │
├── service-teleconsultation.html   │ Six service detail pages,
├── service-vaccination.html        │ all from one shared template
├── service-investigations.html     │
├── service-physiotherapy.html      ┘
├── nrn-wellness-plan.html          NRN (diaspora) programme
├── training.html                   Simulation-Based Training (BLS / CPR / First Aid)
├── testimonials.html               All client testimonials
├── contact.html                    Contact form, map, service area
├── privacy-policy.html             Legal
├── terms-of-use.html               Legal
│
├── css/style.css                   Single stylesheet, 19 numbered sections
├── js/main.js                      Vanilla JS, 9 numbered modules, no dependencies
│
└── assets/
    ├── logo/                       Logo (colour, white, mark, SVG) + favicons
    ├── img/                        Hero and service photography
    ├── team/                       Staff headshots
    └── partners/                   Partner organisation logos
```

**16 pages. No dead links, no missing assets, no orphan pages.** All verified programmatically.

---

## 2. Brand palette

The palette is built from the **logo violet**, which the previous site did not use
(it ran on unrelated blues and greens). The violet is also the colour of the Meraki
nurse uniforms in the company's own photography, so the site, the logo and the team
now read as one brand.

| Token | Hex | Role |
|---|---|---|
| `--brand-600` | `#504098` | **Primary.** Logo violet. Buttons, links, accents |
| `--brand-700` | `#3D2F7D` | Primary hover |
| `--brand-800` | `#2F2363` | Dark section backgrounds |
| `--brand-900` | `#241A4D` | Body text ink, footer |
| `--brand-300/200/100/50` | `#B5ABDD` to `#F6F4FC` | Tints, borders, soft backgrounds |
| `--green-600` | `#0A7357` | **Accent / CTA.** "Care green", high-intent buttons |
| `--green-100` | `#E0F2EC` | Accent tint |
| `--sand-50` | `#FBF9F6` | Warm page background |
| `--sand-100` | `#F4F0EA` | Alternating section background |
| `--ink-muted` | `#5A5570` | Secondary text |

**Contrast, all pairs verified against WCAG 2.1 AA:**

| Pair | Ratio |
|---|---|
| Violet `#504098` on white | 8.31:1 |
| White on violet `#504098` | 8.31:1 |
| Ink `#241A4D` on cream `#FBF9F6` | 13.91:1 |
| Muted `#5A5570` on cream | 6.73:1 |
| White on green `#0A7357` | 5.83:1 |
| White on `#241A4D` | 15.79:1 |

Every combination clears 4.5:1. The green was darkened from a brighter `#0F8A6A`
(which only reached 4.32:1 with white) specifically to pass.

---

## 3. Typography

**Headings: [Rubik](https://fonts.google.com/specimen/Rubik), weight 500**
**Body: [Open Sans](https://fonts.google.com/specimen/Open+Sans), weights 400 to 700**

These match the base fonts already configured in the target WordPress theme, so the
static build and the live Elementor rebuild render identically with no re-styling.

```css
--font-heading: "Rubik", ... sans-serif;
--font-body: "Open Sans", ... sans-serif;
```

- **Rubik** is a geometric sans with slightly rounded corners, which keeps headings
  approachable rather than clinical. At weight 500 it has presence without shouting.
- **Open Sans** has a large x-height and open apertures, so it stays legible at small
  sizes. That matters here: a large share of this audience are elderly patients and
  their families reading service details and phone numbers on a phone.
- Both are variable Google Fonts, loaded in one stylesheet request with `preconnect`
  and `display=swap`, and both appear in Elementor's built-in font picker.

Body text is **16px** at a 1.65 line-height, matching the theme base. Headings run at
1.22 line-height with `-0.01em` tracking, tuned for a sans rather than the serif this
build originally used.

`--font-heading` also drives the stat figures, course fees, step numbers and testimonial
initials, so those pick up Rubik automatically.

## 4. Elementor readiness

This was the governing constraint on the build.

- **Flexbox only, zero CSS Grid.** Every row is `display: flex; flex-wrap: wrap`
  with percentage `flex-basis` columns, which is exactly what an Elementor **Flex
  Container** produces. Nothing needs to be re-thought when it is rebuilt.
- **Every section maps to a native widget.** Headings, text blocks, images, buttons,
  icon boxes, testimonials, star ratings, accordions, image galleries, forms. No
  custom widget is required anywhere on the site.
- **No JavaScript-driven layout.** JS only handles the mobile drawer, the accordion,
  scroll reveal, counters and form validation, all of which Elementor replaces with
  its own equivalents.
- **Section comments.** Every page is divided by `<!-- ===== SECTION NAME ===== -->`
  banners that correspond one-to-one with the containers to create in Elementor.
- **Zero inline styles.** Every rule lives in `style.css` behind a reusable class.
- **Header and footer are byte-identical across all 16 pages.** Copy either one
  block into an Elementor Theme Builder header/footer template.

### Suggested WordPress mapping

| This file | WordPress |
|---|---|
| Header block | Theme Builder → Header template |
| Footer block | Theme Builder → Footer template |
| `service-*.html` | One Elementor **Loop template** + a `service` CPT, or 6 pages |
| Contact / NRN / training forms | **Elementor Forms** widget (see §6) |
| `css/style.css` §01 tokens | Elementor **Site Settings → Global Colors / Fonts** |
| Accordion sections | Elementor **Accordion** widget |
| Testimonials | Elementor **Testimonial** + **Star Rating** widgets |

---

## 5. Accessibility

- Semantic HTML5 landmarks throughout; one `<h1>` per page; **no heading-level skips**
  on any page (verified).
- Skip link to `#main` on every page.
- **All 44 images carry descriptive alt text**, and all carry explicit `width`/`height`
  to reserve space and prevent layout shift (CLS).
- Focus rings are 3px and never removed. `:focus-visible` used so mouse users don't
  see them, keyboard users always do.
- Mobile drawer is a proper `role="dialog" aria-modal="true"` with **focus trapping**,
  Escape-to-close and focus restoration to the trigger.
- Accordions use `aria-expanded` / `aria-controls`, and panels are `role="region"`
  with `aria-labelledby`.
- Form errors appear **next to their own field**, not only summarised at the top; the
  status banner is an `aria-live="polite"` region; invalid fields get `aria-invalid`.
- Star ratings expose `role="img"` with an `aria-label` ("Rated 5 out of 5") so the
  rating is never conveyed by shape and colour alone.
- **Every interactive control is at least 44px tall** (WCAG 2.5.5), verified
  programmatically across 6 viewport widths. Inline links inside body text use the
  standard inline exception.
- `prefers-reduced-motion: reduce` disables all animation, transitions and reveals.
- **No horizontal scrolling at any width.** Verified at 320, 375, 414, 768, 1024
  and 1440px across all pages.

### Progressive enhancement

Scroll-reveal hides elements only under a `.js` class added by an inline script in
`<head>`. **With JavaScript disabled, the entire site renders fully visible.** No
blank sections. A 1.2s timer also force-reveals anything in view if the
IntersectionObserver has not fired.

---

## 6. The forms are mock-ups

The contact, NRN and training forms are **fully styled and validated but do not send
anything**. This is deliberate: they are being rebuilt with Elementor Forms, which
supplies its own validation, spam protection and mail routing, so a backend written
now would be discarded.

They demonstrate the real states: required-field errors, email/phone format errors,
per-field messages, and a success banner. Field names (`name`, `phone`, `email`,
`service`, `area`, `message`, `consent`) are ready to map onto Elementor form fields.

`js/main.js` §07 is the block to delete during WordPress integration.

---

## 7. Performance

- **Total assets: 3.4MB** across 26 optimised images.
- All photography resized to max 1400px wide and re-encoded as JPEG at quality 55.
- Logo kept as PNG (transparency) with an SVG also supplied.
- Hero images use `fetchpriority="high"`; everything below the fold is `loading="lazy"`
  with `decoding="async"`.
- **No frameworks, no jQuery, no icon font.** All 34 icons are inlined SVG.
- Two network requests beyond HTML/CSS/JS: the Google Fonts stylesheet and the map iframe.

---

## 8. SEO

- Unique `<title>` and `meta description` per page, written for local intent
  ("at home in Kathmandu, Nepal").
- Canonical URLs, Open Graph and Twitter card tags on all pages.
- **JSON-LD structured data**: `MedicalBusiness` schema on the home page (with NAP,
  service area and social profiles), and `FAQPage` schema on all six service pages.
- Breadcrumb navigation on interior pages.

---

## 9. Content changes from the existing site

Content is otherwise verbatim. These are the deliberate edits:

1. **Spelling normalised to British/Nepali English** (`personalised`, `specialised`,
   `programme`). The old site mixed both conventions inconsistently.
2. **Nav restructured** from 5 flat items to `Home / About / Services / Programmes /
   Testimonials / Contact`, so the NRN plan and training programme are reachable from
   the header rather than only the footer.
3. **`Sabita Chapagain` given a job title** ("Registered Nurse"). The existing About
   page shows her photo and name with no role. **Please confirm this is correct.**
4. **Office hours added** (Sunday to Friday, 8:00 to 18:00; nursing 24/7). This was not
   stated anywhere on the old site. **Please confirm.**
5. **Phone formatted** as `+977 984 002 9313` for readability; the `tel:` link keeps
   the raw `+9779840029313`.
6. Two testimonials that existed on the testimonials page but not the home page
   (Yashaswi Shrestha, Vicki Gupta) are now included. Yashaswi's contains mild
   criticism, kept verbatim because mixed reviews read as more credible, but **say the
   word and I'll drop it**.
7. **`training.html` is built from `/simulation-based-training/`** (the public
   BLS / CPR / First Aid course catalogue), *not* from
   `/simulation-based-home-health-care-training/` (the one-off 3-day cohort dated
   May 2026). The old site has both; the cohort page has expired and is not
   represented on the new site. Course fees shown are NRs 4,000 (BLS) and
   NRs 2,000 (CPR & AED / First Aid). **Please confirm these are current.**

---

## 10. Rebuilding the HTML

The HTML files are the deliverable and are edited directly. They were originally
generated from shared templates to keep the header, footer and six service pages
consistent, so if you change the header or footer, apply the same change to all 16
files (they are byte-identical blocks, so a find-and-replace across the folder works).

---

## 11. Running locally

```bash
python3 -m http.server 8765 --directory site
```

Then open <http://localhost:8765>.
