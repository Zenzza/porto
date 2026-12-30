# Neo-Swiss Poster / Archival Index Portfolio Design Specification

**Date:** 2026-12-06  
**Approach Selected:** Approach 1 — The Living Archival Monograph (12-column poster hero, floating plate index, featured parallax spread, dual-discipline case studies)

---

## 1. Intent & Audience

- **Role:** UI-UX Designer & Full-Stack Software Engineer.
- **Audience:** Hiring managers, engineering leads, product founders, and freelance clients assessing both visual systems craft and full-stack software architecture.
- **Core Thesis:** Prove visual precision and engineering rigor through the site itself, letting typography, structural grid hairlines, and interactive visual plates lead while decorative chrome recedes.
- **Non-Goals / Anti-Goals:** No CMS or database backend, no contact form backend, no fabricated client logos, no invented statistics or testimonials, no generic bento grids, no fake terminal windows, no scroll-jacking, and no parallax on running body text.

---

## 2. Antislop Dials & R-31 Design Reasons

- **Dials:** `ENERGY 2` (confident editorial studio) / `RHYTHM 3` (varied asymmetric compositions per section) / `MOTION 3` (scroll-linked parallax plates, cursor-tracked floating preview, baseline mask hero reveal, live coordinate rail; zero endless loops).
- **Color Strategy (R-01, R-29, R-31):** Archival Paper Light (`#F5F4F0`) ground with jet ink (`#111111`), warm stone hairlines (`#D4D2C9`), and a single chromatic accent (**Signal Cobalt `#0047AB`**) for primary CTAs and focal geometric plates, paired with a persisted **Darkroom** toggle (`#0E0E0D` ground, `#F2F1EC` ink, `#669EFF` Signal Cobalt Dark). Both modes preserve >= 4.5:1 WCAG AA contrast.
- **Typography (R-06, R-31):** **Schibsted Grotesk** for display headlines and body copy (contemporary Neo-Grotesque optical precision without falling into generic default picks), paired with **Chivo Mono** strictly for tabular index numbers (`01`..`05`), years, stack tags, and `Y:` scroll coordinates (`tabular-nums`).
- **Layout Rhythm (R-05, R-14, R-31):** Four distinct asymmetric compositions on `/` (Poster Split Hero -> Hairline Archival Work Index -> Asymmetric 2-Plate Parallax Spread -> Dual-Column Practice & Editorial Contact Close) so no two consecutive sections share the same template.
- **Motion (R-19, R-31):** Native `requestAnimationFrame` scroll-linked parallax inside clipped plate frames guides depth perception without jarring body text; lerped cursor-tracked floating preview lets desktop visitors inspect plates directly from the dense index, with inline plates on touch devices and full `prefers-reduced-motion: reduce` opt-out.
- **Elevation & Radius (R-11, R-12, R-31):** `0px` architectural grid edges and `2px` max interactive control radius; flat ground plane with elevation reserved strictly for the floating cursor preview plate.
- **Placeholders (R-23, R-38):** All personal identifiers (`[YOUR NAME]`, `[CITY / TIMEZONE]`, `hello@yourdomain.example`) and sample project entries live in a single typed file (`data/portfolio.ts`) clearly marked as replaceable slots, with bespoke geometric Swiss poster plates that yield automatically to `next/image` once real screenshots are supplied.

---

## 3. Approaches Considered

1. **Approach 1 (Selected): Living Archival Monograph** — Full-bleed 12-column Swiss poster hero + ruled archival work index with cursor-tracked floating preview + asymmetric 2-plate parallax spread + `/work/[slug]` dual-track case studies. Chosen for maximum poster scale on viewport 1, clean separation of design and engineering evidence, and lean Server/Client Component boundaries.
2. **Approach 2: Split-Column Studio Dossier** — Sticky 35% left masthead + 65% scrolling stream. Traded off because narrowing desktop hero width reduces poster impact.
3. **Approach 3: Full-Screen Typographic Catalog** — Stark index with full-viewport backdrop swaps. Traded off because background image swaps risk text contrast across themes and leave less structure for engineering depth.

---

## 4. Exact Token System

### Archival Paper (Light Default)
- `--bg`: `#F5F4F0`
- `--surface`: `#EAE8E1`
- `--ink`: `#111111`
- `--ink-muted`: `#4A4945`
- `--line`: `#D4D2C9`
- `--accent`: `#0047AB`
- `--on-accent`: `#F5F4F0`
- `--plate-bg`: `#141413`
- `--plate-ink`: `#F5F4F0`

### Darkroom (Dark Mode)
- `--bg`: `#0E0E0D`
- `--surface`: `#181816`
- `--ink`: `#F2F1EC`
- `--ink-muted`: `#A8A69E`
- `--line`: `#2A2A27`
- `--accent`: `#669EFF`
- `--on-accent`: `#0E0E0D`
- `--plate-bg`: `#161614`
- `--plate-ink`: `#F2F1EC`

---

## 5. Route & Data Architecture

- `/` (`app/page.tsx`): Poster Hero (`#hero`), Archival Work Index + Featured Parallax Spread (`#work`), Dual Discipline Practice (`#practice`), Editorial Close (`#contact`), plus `xl` fixed `ScrollCoordinateRail`.
- `/work/[slug]` (`app/work/[slug]/page.tsx`): Statically pre-rendered via `generateStaticParams()` (`cacheComponents: true` compatible). Metadata grid, parallax hero plate, sticky deliverables + Design Decisions & Engineering Architecture lists, secondary parallax plate, and circular Previous/Next project navigation.
- `/not-found` (`app/not-found.tsx`): Neo-Swiss 404 poster with direct return to `/`.
- `data/portfolio.ts`: Single source of truth for `PROFILE`, `PRACTICE_PILLARS`, `PROJECTS`, `filterProjectsByDiscipline`, `getProjectBySlug`, and `getAdjacentProjects`.
