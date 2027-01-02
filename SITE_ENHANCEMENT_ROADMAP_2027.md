# Stillware Ltd (`stillwareltd.com`) — Site-Wide UI/UX, SEO, AEO & Growth Enhancement Roadmap (2027)

**Date:** 2 January 2027
**Scope:** Full programmatic and template audit of `https://www.stillwareltd.com/` across all **297 built HTML files** (**240 indexable pages**, **57 noindex pages**, **151 blog posts**, **15 free tools**, **3 quote templates**, **26 RankUp Chess pages**, **12 checkmate pattern pages**, **2 video hubs**, and **3 product lines: Zeroed, RankUp Chess, and Held**).
**Guardrails respected:** All recommendations strictly follow `CLAUDE.md` and `SEO_STRATEGY.md` — **never delete, redirect, or noindex a protected URL** (`seo/protected-urls.txt`), preserve top-3 query keywords/URLs/H1s on ranking pages, log every edit in `seo/CHANGES.md`, use trailing-slash canonical internal links, verify all third-party facts, and keep every printable/calculator ungated and privacy-first.

---

## 0. Bug Fixed in This Session (Video Shrinking on Click)

### Root Cause
On `/zeroed/` (and identically on `/videos/zeroed/` and `/videos/rankupchess/`), the click-to-play YouTube facade replaces a static `<button>` with a dynamically created `<iframe>` via `document.createElement('iframe')`. Because Astro `<style>` blocks are **scoped by default** (`[data-astro-cid-...]`), rules like `.latest-video-frame` and `.embed` were compiled to require the Astro scope attribute — which dynamically created `<iframe>` nodes do not receive. As a result, clicking Play dropped all CSS sizing and collapsed the iframe to the browser's default **300 × 150 px** box.

### Fix Applied & Verified (`npm run build` passed all checks)
- `src/pages/zeroed.astro`: Scoped via parent `.latest-video-wrap :global(.latest-video-frame)` with explicit `width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0;`.
- `src/pages/videos/zeroed.astro`: Scoped via `.card :global(.embed)` and `.card :global(.embed.portrait)`.
- `src/pages/videos/rankupchess.astro`: Scoped via `.card :global(.embed)` and `.card :global(.embed.portrait)`.
- Verified all other video embeds (`src/pages/blog/[slug].astro`, `src/pages/rankupchess.astro`, `src/pages/rankupchess/*.astro`) already used `:global(...)`.

---

## 1. Site-Wide Audit Scorecard (Baseline: 2 January 2027)

| Audit Metric | Current State | Target State | Priority |
|---|---|---|---|
| **Indexable pages / Total built HTML** | 240 / 297 | Clean, structured hubs + zero thin pages | — |
| **Pages missing `<main>` landmark** | **225 / 240** (93.8%) | **0** (wrap in `Layout.astro`) | P0 |
| **Heading hierarchy skips (`h1→h3`, `h2→h4`)** | **7 pages** (6 tools + `/zeroed/`) | **0** | P0 |
| **Titles > 60 chars** | **16 indexable pages** (up to 81 chars on `/held/`) | **0** | P0 |
| **Meta descriptions > 160 chars** | **24 indexable pages** (up to 266 chars) | **0** | P0 |
| **Titles < 30 chars** | **7 pages** (`/support/`, `/manifesto/`, 4 tags, `/terms/`) | **0** (descriptive, query-matched) | P1 |
| **Indexable pages falling back to square `StillwareLtd_logo.png` as `og:image`** | **68 pages** (51 non-blog + 17 blog) | **0** (1200×630 cluster/page cards) | P1 |
| **Undersized blog hero images (< 1200 px wide)** | **2 posts** (`best-offline-chess-app-for-kids`, `how-zeroed-encrypts-your-data`) | **0** | P1 |
| **Blog posts with stale 2025/2026 year in title** | **8 posts** | **0** (refreshed to 2027 or evergreen) | P1 |
| **Pillar articles missing `FAQPage` schema** | **27 / 64 pillar posts** (42%) | **≤ 5** (100% of commercial & guide pillars) | P1 |
| **Indexable pages missing `BreadcrumbList` schema** | **33 pages** (incl. `/zeroed/`, `/rankupchess/`, `/tools/`, `/apps/`) | **0** (except `/`) | P1 |
| **Indexable pages with < 300 words (thin)** | **12 pages** (incl. `/apps/`, 2 legacy calculators, `/templates/`) | **0** on core/tool hubs | P1 |
| **Calculator pages with in-page `NewsletterSignup`** | **0 / 10** (`ToolLayout.astro` omits it) | **10 / 10** (contextual post-result signup) | P0 |
| **AEO `/llms.txt` coverage** | Missing **Held**, schools hub, printables; duplicate RankUp sentence; no `/llms-full.txt` | Complete `/llms.txt` + `/llms-full.txt` | P0 |

---

## 2. UI/UX & Conversion Rate Optimization (CRO) Enhancements

### 2.1 Global Shell, Navigation & Accessibility (`Layout.astro`, `Header.astro`, `Footer.astro`, `global.css`)

1. **Reclaim Above-the-Fold Real Estate (Shrink Fixed Navbar)**
   - **Problem:** `Header.astro` sets `.logo-img { height: 85px; }` plus `1rem` top/bottom padding, creating a **~117 px tall fixed bar** across every page (eating ~15% of a 1366×768 laptop viewport and forcing `padding-top: 11rem–12rem` on every hero).
   - **Fix:** Reduce desktop logo height to `48px` (and `40px` on scroll / mobile) with a crisp compact header (~72 px tall). Keep the slogan readable beside it and smoothly tighten padding on scroll.
2. **Multi-Product Navigation + Context-Aware Header CTA**
   - **Problem:** The top nav (`Apps | Tools | Manifesto | Blog | Support | Get Zeroed`) hides **RankUp Chess**, **Held**, **Budgeting Guide**, **Checkmate Patterns**, and **About**; worse, a parent browsing `/rankupchess/` or an investor reading `/held/` sees a prominent **"Get Zeroed"** button in the navbar.
   - **Fix:**
     - Add an accessible hover/click dropdown on **Apps ▾** listing: *Zeroed (Offline Budgeting)*, *RankUp Chess (Kids Chess Academy)*, *Held (Portfolio & Net Worth Tracker)*.
     - Add a dropdown or cleaner grouping for **Free Tools ▾** (*Calculators*, *Printable Chess Packs*, *Budgeting Guide*, *Trades Templates*).
     - Include **About** in the header (or inside Manifesto/About) to surface founder Tejaswi Dhulipala and strengthen trust.
     - Make the primary navbar pill **context-aware**: `"Get RankUp Free"` on `/rankupchess/*` and `/chess/*`, `"Explore Held"` on `/held/` and investing posts, and `"Get Zeroed"` on budgeting/default pages.
3. **Accessibility Foundations (WCAG 2.2 AA)**
   - **Add `<main id="main-content">`** in `Layout.astro` (or ensure every page wraps main content once) and add a keyboard-visible **"Skip to content"** link as the first element inside `<body>`. This immediately resolves **225 pages missing a `<main>` landmark**.
   - **Mobile drawer accessibility (`Header.astro`)**: Add `aria-expanded="false"` and `aria-controls="mobile-nav"` to `.hamburger-btn`, toggle `aria-expanded` in JS, close on `Escape` key, and move focus cleanly into the drawer when opened.
   - **Fix all 7 heading-level skips**:
     - `src/pages/zeroed.astro`: Change FAQ items from `<h4>` to `<h3>` (under `<h2>Frequently Asked Questions</h2>`).
     - 6 calculators (`50-30-20`, `debt-payoff`, `emergency-fund`, `net-worth`, `savings-goal`, `true-hourly-wage`): Add an `<h2>` (e.g., `"Your Results"` or visually-hidden `"Calculator"`) before any `<h3>` inside `.results-panel` / `.cta-banner`.
4. **Remove Dead CSS & Dead JS**
   - Remove unused `.newsletter-form` styles in `Footer.astro`, unused `.newsletter-cta-form` / `.card-hero-image` / `.post-hero-image` styles in `blog/index.astro`, and the dead `.scarcity-text` counter script in `zeroed.astro`.

---

### 2.2 Page-by-Page UI/UX Improvements

#### A. Homepage (`src/pages/index.astro`)
- **Multi-Product Positioning Above the Fold:** Currently the hero H1 (`"Your budget. Your device. Yours forever."`) reads as a Zeroed-only page, hiding RankUp Chess (live on 4 platforms + Google Play Expert Approved) and Held (launching v1.0).
  - *Enhancement:* Keep the strong pay-once/local-first promise, add a compact 3-app quick-jump strip right beneath the hero CTAs (`Zeroed · Offline Budgeting`, `RankUp Chess · Kids Chess Academy`, `Held · Investment Tracker`), and add a **Held spotlight section** below RankUp Chess.
- **Add a Compact "Founder's Note" Trust Band** (per `BRAND_PIVOT_STRATEGY.md`): Between the Four Pillars and the app spotlights, add a 50-word signed note from Tejaswi Dhulipala (MSc Data Science, Founder & Director, Companies House 16927952) linking to `/about/`. This boosts both human conversion trust and E-E-A-T signals.
- **Fix the 3+1 Orphan Grid:** `.guide-hubs` renders 4 cards in a 3-column grid (`grid-template-columns: repeat(3, 1fr)`), leaving 1 lonely card on row 2. Switch `.guide-hubs` to `repeat(4, 1fr)` on desktop (`repeat(2, 1fr)` on tablet).

#### B. Zeroed Landing Page (`src/pages/zeroed.astro`)
- **Fix the 3+1 Orphan Downloads Grid:** `.direct-downloads-grid` uses `repeat(3, 1fr)` for **4 platform cards** (macOS, iOS, Windows, Android). Switch to `repeat(4, 1fr)` on desktop (`>= 1024px`) and `repeat(2, 1fr)` on tablet (`768px–1023px`) so all 4 platforms sit symmetrically on one row.
- **Add Interactive Controls to Hero Desktop Carousel:** Currently the 3 desktop screenshots auto-rotate every 4 seconds with no tabs, no dots, no pause on hover, and no caption telling visitors what screen they are seeing. Add 3 clickable pill tabs (`Today`, `Budget`, `Accounts`) that pause auto-advance on interaction and respect `prefers-reduced-motion`.
- **Interactive 5-Year Cost Comparison Widget:** Upgrade the static `#comparison` table with a quick competitor pill selector (`YNAB $109/yr` | `Monarch $99.99/yr` | `EveryDollar $79.99/yr` | `Quicken Simplifi $71.88/yr` | `Goodbudget $80/yr`) that dynamically updates the 5-year savings figure against Zeroed's `$19.99` founder price (`$39.99` after 14 Feb 2027).
- **Sticky Bottom Trial Bar:** Once the hero scrolls out of view, show a subtle, dismissible sticky bottom bar: *"Zeroed · 34-day free trial (no card) · $19.99 founder price (X days left)"* + OS-smart download button.
- **Accordion FAQs + Better Scannability:** Convert the 10-card FAQ wall into clean expandable `<details>` accordions (first 2 open by default) or 2 grouped columns (*Pricing & Trial* vs *Privacy, Sync & Migration*) so mobile users don't scroll through 2,000px of dense FAQ cards.
- **Thumbnail Resolution on Video Facade:** Use `sddefault.jpg` / `maxresdefault.jpg` with `hqdefault.jpg` fallback (`onerror`) so the 860 px wide video player doesn't stretch a 480×360 letterboxed thumbnail with black bars at top and bottom.

#### C. RankUp Chess (`src/pages/rankupchess.astro` & 25 Sub-Pages)
- **Interactive "Try a 1-Move Checkmate" Mini-Board on `/rankupchess/`:** Give visiting parents and kids a 10-second taste of the app right in the browser (using the existing Sing-Along SVG pieces — zero external libraries!). After solving 1 fun mate-in-1 puzzle, reveal *"Nice find! Solve 30,000+ more offline in RankUp Chess — Free Download"*.
- **Parent vs. School/Club Switcher Banner:** Add a clear callout near the top linking teachers/coaches to `/rankupchess/schools/` and `/rankupchess/schools/chess-week/` ("Running a school chess club? Free classroom kit & privacy pack →").
- **Cross-Link Printable Hub Navigation:** The 20+ printable card pages (`/rankupchess/traps/`, `/endgames/`, `/checkmates/`, `/piece-values/`, `/castle-early/`, etc.) are goldmines for YouTube QR traffic, but they currently act as isolated spokes. Add a compact **"More Free Printable Chess Cards"** horizontal shelf at the bottom of every printable page + a subtle contextual newsletter signup (*"Get new printable chess sheets as we release them"*).

#### D. Held Landing Page (`src/pages/held.astro`)
- **Visual Product Proof:** Currently `/held/` is text-only — no app screenshots! Add 3 annotated previews: (1) *Invested vs. Value compounding chart*, (2) *Interactive FIRE Sandbox*, and (3) *Veiled Share Card (% only, zero currency amounts)*.
- **Unify Waitlist with Buttondown Newsletter:** Replace the standalone Netlify form (`name="held-waitlist"`, which posts to `/success/` and creates a separate silo) with `NewsletterSignup` (or a tagged Buttondown form `tag=held-waitlist`) so early-access signups receive launch emails and land on a rich confirmation hub.

#### E. Apps Hub (`src/pages/apps.astro`)
- **Eliminate Thin Content (currently 121 words):** Add a side-by-side **Stillware Portfolio Comparison Table** (Zeroed vs. RankUp Chess vs. Held: Problem solved, Platforms, Offline/Encryption, Pricing model, Free Trial/Tier, Quick Links to Guides & Free Tools) + `ItemList` schema + a compact "Why all Stillware apps share the same four rules" block.

#### F. Blog Index (`src/pages/blog/index.astro`) & Article Template (`src/pages/blog/[slug].astro`)
- **Fix Outdated Blog Index Hero Copy:** Change *"Thoughts on software ownership, privacy, and the anti-SaaS movement."* to accurately reflect the 3 real pillars: *"Guides on subscription-free budgeting, kids' chess & puzzles, private investing, and local-first software."*
- **Solve the 151-Post Vertical Wall on `/blog/`:** Dumping 151 `<article>` cards onto one HTML page hurts UX, crawl depth, and DOM performance. Add:
  1. **Topic Filter Tabs** (client-side progressive enhancement + anchor links): `All` | `Budgeting & Zeroed (84)` | `Chess & Kids (36)` | `Investing & Held (5)` | `Privacy & Anti-SaaS (24)`.
  2. **Instant Keyword Search Input** (filters titles/descriptions/tags client-side with zero server calls).
  3. **Quick Links to Pillar Hubs** at the top (`/budgeting/`, `/chess/checkmate-patterns/`, `/tools/`).
  4. **Load-More / Pagination** (show first 18 posts immediately, reveal more on click, while keeping anchor links crawlable or using `/blog/page/2/`).
- **Article Template Upgrades (`blog/[slug].astro`):**
  - Add a **sticky desktop Table of Contents (TOC)** sidebar on long-form guides (`wordCount >= 1200`), auto-generated from H2s, plus a slim top reading-progress bar.
  - Upgrade the **mid-article and end-of-article Newsletter Signup** to be **cluster-specific** (Budgeting posts offer a free printable budget/sinking-funds pack + founder-price reminder; Chess posts offer new monthly puzzle sheets; Investing/Held posts offer Held v1.0 launch access + XIRR spreadsheet).

#### G. Free Tools Hub (`/tools/`) & Calculator Pages (`ToolLayout.astro` + 15 Pages)
- **Fix Contradictory Copy on `/tools/`:** Line 147 says *"High-quality PDFs sent straight to your inbox."* — this is false (all 4 PDFs download directly with zero email gate, which is a huge trust win!). Change to *"Instant free PDF downloads — no email or account required."* and rename `gatedTools` → `printableTools`.
- **Upgrade Legacy Thin Calculators onto `ToolLayout.astro`:**
  - `src/pages/tools/saas-vs-ownership-simulator.astro` (125 words, hardcoded `£`, no FAQs, no `WebApplication` schema, outdated CTA)
  - `src/pages/tools/true-hourly-wage-calculator.astro` (139 words, hardcoded `£`, no FAQs, no `WebApplication` schema, outdated CTA)
  - *Fix:* Migrate both to `ToolLayout.astro`, add `$ / £ / €` currency selector, add 500+ words of answer-first guide prose + worked examples + 6 FAQs + `WebApplication` & `FAQPage` schema.
- **Make Every Calculator 3× More Useful & Shareable (in `ToolLayout.astro`):**
  1. **Live auto-calculation** as inputs change (plus keeping the Calculate button for accessibility).
  2. **Pure SVG visual breakdown** (horizontal stacked bar or donut chart for 50/30/20, debt snowball vs. avalanche timeline curve, compound interest principal vs. growth bars — zero external charting libraries).
  3. **"Copy Share Link" & "Print / Save as PDF" buttons** in the results panel (encodes non-sensitive inputs in the URL hash `#...`, never sent to any server, so couples can share a budget split or bookmark their debt plan).
  4. **In-Page Contextual `NewsletterSignup` inside `ToolLayout.astro`:** Place a compact opt-in card right below the results/CTA banner (*"Want new free calculators & printable budget sheets as we build them?"*). Currently **0 of 10 calculators** have an in-page newsletter box!
  5. **Direct Printable Download Bridge on Budget Calculators:** On `zero-based-budget-calculator` and `50-30-20-budget-calculator`, add a button to download the matching `/tools/cash-envelope-ledgers/` PDF or open Zeroed's 34-day trial.

#### H. Supporting Pages (`/budgeting/`, `/press/`, `/support/`, `/videos/*`, `/404`)
- **`/budgeting/`:** Add the **5 missing January 2027 budgeting guides** to the `"Apps and alternatives"` table (`quicken-alternatives-no-subscription`, `everydollar-alternatives-no-subscription`, `monarch-money-alternatives-one-time-payment`, `mint-alternatives-no-subscription`, `best-offline-budget-app-for-mac`).
- **`/press/`:** Update stale `"Version 1.3.0"` screenshot note (Zeroed is v1.7.23!), add dedicated fact sheets & asset zips for **RankUp Chess** and **Held**, and add `BreadcrumbList`.
- **`/support/`:** Add **Held** support card, add a self-service **"Lost your licence key? Resend it"** helper (wiring to existing `/api/licenses/resend-key` endpoint!), add `FAQPage` schema, and tighten title (`"Support — Stillware Ltd"` → `"Stillware Support: Guides, Sync & Licence Help"`).
- **`/videos/zeroed/` & `/videos/rankupchess/`:** Add category/topic filters, link each video to its companion blog article or printable card where one exists, and add `CollectionPage` + `ItemList` + `VideoObject` schema.
- **`/404`:** Add a quick link to `/held/`, `/budgeting/`, and `/chess/checkmate-patterns/` alongside Zeroed, Tools, and RankUp Chess.

---

## 3. Technical & On-Page SEO Enhancements

> **Safety Rule (`CLAUDE.md` Rule 2):** On any protected page (`seo/protected-urls.txt`), **keep the URL slug, H1, and top-3 Search Console query words in `<title>`**, cut 0 words, and log every change with baseline impressions in `seo/CHANGES.md`.

### 3.1 Metadata Hygiene Fixes (Exact Pages Identified by Audit)

#### A. Over-Length Titles (> 60 chars — 16 indexable pages)
Tighten `<title>` / `seoTitle` to **50–60 chars** (preserving primary query words):
1. `/held/` (81 chars) → `"Held: Offline Net Worth & Portfolio Tracker (Pay Once)"` (54 chars)
2. `/blog/how-to-build-a-digital-family-museum-before-downsizing/` (62 chars, also says `"in 2025"`) → add `seoTitle: "How to Build a Digital Family Museum Before Downsizing"` (54 chars)
3. `/blog/how-to-record-family-stories-step-by-step/` (67 chars) → add `seoTitle: "How to Record Family Stories Before They're Lost"` (48 chars)
4. `/blog/daily-chess-puzzle-21-.../` (63 chars) & `daily-chess-puzzle-6-.../` (62 chars) → trim `seoTitle` to ≤ 58 chars.
5. **11 RankUp Chess sub-pages** (61–73 chars): `/castle-early/` (69), `/checkmates/` (63), `/chess-rules/` (68), `/evidence/` (61), `/famous-games/` (73), `/first-week/` (65), `/levels/` (65), `/piece-values/` (62), `/schools/chess-week/` (70), `/schools/` (72), `/sing-along/` (69) → remove redundant `"| RankUp Chess"` / `"(PDF)"` padding so the high-CTR keyword + `"Free PDF"` stays untruncated in SERPs.

#### B. Over-Length Meta Descriptions (> 160 chars — 24 indexable pages)
Trim to **140–158 chars** with a clear value hook + `"No sign-up"` / `"Free PDF"` CTA:
- `/held/` (174), `/newsletter/` (163), `/rankupchess/` (161), `/rankupchess/terms/` (180), `/rankupchess/schools/` (204), `/rankupchess/schools/chess-week/` (266), `/rankupchess/levels/` (263), `/rankupchess/prodigy/` (263), `/rankupchess/traps/` (252), `/rankupchess/champions/` (214), `/rankupchess/famous-games/` (214), `/rankupchess/checkmates/` (200), `/rankupchess/chess-clock/` (193), `/rankupchess/puzzles/` (191), `/rankupchess/endgames/` (180), `/rankupchess/castle-early/` (178), `/rankupchess/chess-rules/` (172), `/rankupchess/first-tournament/` (164), `/rankupchess/learn/` (163), `/rankupchess/sing-along/` (163), `/rankupchess/hanging-pieces/` (161), and 3 blog posts (`best-creative-apps-kids-screen-time-alternatives` 166, `mint-alternatives-no-subscription` 163, `envelope-budgeting-app-no-bank-sync` 161).

#### C. Stale Year Refresh (8 Live Blog Posts Still Saying `2025` or `2026`)
Refresh verified pricing/facts and update `title` / `seoTitle` / `updated: 2027-01-...` (never changing the URL slug!):
- **High-priority commercial posts:**
  - `portfolio-tracker-sharesight-kubera-portfolio-performance-compared` (`(2026)` → `(2027)`) — critical for Held launch!
  - `data-breach-what-happens-to-your-financial-data` (`in 2026` → `in 2027`)
  - `manual-expense-tracking-2026-mindset-shift` (`in 2026` → `in 2027`)
- **General/evergreen posts:**
  - `what-is-local-first-software-movement-guide-2026` (also missing `appCluster: "general"` and `pillar: "guide"` in frontmatter!)
  - `local-first-software-movement-why-it-matters` (`in 2025` → evergreen or `2027`)
  - `how-to-build-a-digital-family-museum-before-downsizing` (`in 2025` → remove year)
  - `best-apps-for-seniors-easy-to-use-2026` & `best-offline-hiking-journal-apps` (re-check or move to 2027).

#### D. Social Preview Images (`og:image`) & Hero Warnings
- **Fix the 2 `optimize-heroes` warnings:** Replace the 640px-wide `hero.png` files in `best-offline-chess-app-for-kids` and `how-zeroed-encrypts-your-data` with crisp `1600×900` `.webp` editorial heroes so Google Discover (`max-image-preview:large`) and social cards render full-bleed.
- **Eliminate the 68 Default Square Logo Fallbacks:** Create 6 reusable `1200×630` branded `.png`/`.webp` social cards and wire them into page props:
  1. `/og/rankupchess-default.png` → `/rankupchess/`, `/rankupchess/guide/`, `/rankupchess/schools/*`, `/videos/rankupchess/`
  2. `/og/held-default.png` → `/held/` and `held`-cluster posts lacking a hero
  3. `/og/tools-default.png` → `/tools/` and `ToolLayout.astro` default `ogImage`
  4. `/og/budgeting-hub.png` → `/budgeting/` and `/zeroed/guide/`
  5. `/og/checkmate-patterns.png` → `/chess/checkmate-patterns/*`
  6. `/og/stillware-brand.png` → `/about/`, `/apps/`, `/manifesto/`, `/newsletter/`, `/press/`, `/support/`

### 3.2 Breadcrumbs, Internal Linking & Technical Polish
- **Add `breadcrumbs` prop to all 33 missing indexable pages:** `/zeroed/`, `/rankupchess/`, `/apps/`, `/tools/`, `/manifesto/`, `/support/`, `/press/`, `/newsletter/`, `/videos/zeroed/`, `/videos/rankupchess/`, `/rankupchess/schools/`, `/rankupchess/schools/chess-week/`, `/rankupchess/sing-along/`, `/rankupchess/terms/`, `/privacy/`, `/terms/`, `/delete-account/`, and `/blog/tag/[tag].astro`.
- **Add `netlify.toml` Security & Trust Headers:** Add `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Frame-Options: SAMEORIGIN`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Modern Favicon Set (`Layout.astro`):** Add `/favicon.svg`, `apple-touch-icon` (180×180), and a lightweight `site.webmanifest` alongside `/logo.png`.
- **Post-Launch Rollover Checklist (14 February 2027):** Centralize Zeroed's founder-price string/date (`2027-02-14`, `$19.99` → `$39.99`) into a single `src/data/zeroed-pricing.ts` constant (just like `src/data/rankup-downloads.ts`) so that on 15 Feb 2027, updating 1 file cleanly updates `/zeroed/`, `AppFirst.astro`, `StoreLinks.astro`, `ToolLayout.astro`, `/about/`, `/press/`, `/llms.txt`, and `/newsletter/confirmed/` with zero stale-price drift!

---

## 4. Answer Engine Optimization (AEO / GEO) Enhancements

AI answer engines (ChatGPT Search, Perplexity, Claude Search, Google AI Overviews) reward **verified single-source facts, structured entities, direct answer blocks, comparison tables, and primary empirical data**. Stillware already has a strong foundation (`KeyFacts`, `robots.txt` allowing `OAI-SearchBot`/`ClaudeBot`/`PerplexityBot`, `Organization` + `Person` graph, `/llms.txt`). Here is how to move into the top tier:

### 4.1 Upgrade `/llms.txt` and Ship `/llms-full.txt`
1. **Fix `src/pages/llms.txt.js` immediately:**
   - Add **Held** (`https://www.stillwareltd.com/held/`) under `## Apps` with verified facts (offline net worth & portfolio tracker, XIRR/TWR, FIRE sandbox, 15+ broker CSV importers, Argon2id + AES-256 `.held` SQLite file, zero bank logins, pay-once).
   - Remove the duplicated sentence in RankUp Chess's line (`"...RankUp Chess. No ads, no subscription and it works offline."`).
   - Add high-value hubs: `/rankupchess/puzzles/`, `/rankupchess/schools/`, `/templates/`, `/newsletter/`.
2. **Create `src/pages/llms-full.txt.js` (`/llms-full.txt`):**
   - Auto-generated at build time containing: full structured product spec sheets for Zeroed, RankUp Chess, and Held; exact "Who it is for / Not for" lists; verbatim FAQs from `/zeroed/`, `/rankupchess/`, `/held/`; complete list of all free calculators with formulas; and a structured summary of competitor comparison tables (with `"Prices checked [date]"` timestamps). Link to `/llms-full.txt` from `/llms.txt`.

### 4.2 Close Structured Data Gaps (Rich Results & AI Entity Extraction)
| Page / Group | Missing Schema | Exact Action |
|---|---|---|
| **27 Pillar Blog Posts** (incl. `zeroed-vs-ynab-2026`, `switch-from-ynab-to-zeroed`, `zero-based-budgeting-explained-simply`, `best-offline-chess-puzzles-for-kids`, `best-gamified-chore-tracker-for-kids-no-subscription`) | `FAQPage` | Add a concise 4–6 question `## Frequently asked questions` section using `**Question?**` format so `faqFromBody()` automatically emits `FAQPage` JSON-LD. |
| **`/zeroed/guide/`, `/rankupchess/guide/`, `/rankupchess/first-week/`, `/rankupchess/teach-your-child-chess/`, `switch-from-ynab-to-zeroed`** | `HowTo` | Emit `HowTo` JSON-LD with `HowToStep` entries matching the visible numbered steps. |
| **`/zeroed/`**, **`/videos/zeroed/`**, **`/videos/rankupchess/`** | `VideoObject`, `CollectionPage`, `ItemList` | Emit `VideoObject` for the featured video on `/zeroed/` and `CollectionPage` + `ItemList` of `VideoObject` items on both `/videos/*` hubs. |
| **`/apps/`**, **`/tools/`**, **`/templates/`**, **`/blog/`** | `CollectionPage` + `ItemList` | Enumerate every app, calculator, template, and featured guide as structured `ListItem` nodes. |
| **`/rankupchess/`** | Richer `SoftwareApplication` | Add `image`, `educationalUse: "Chess instruction and tactics practice"`, `audience: { "@type": "EducationalAudience", "educationalRole": "student" }`, and `award: "Google Play Expert Approved (Ages 6+)"`. |
| **`/held/`** | Richer `SoftwareApplication` | Add `image`, `featureList`, and `offers` (when checkout goes live). |
| **`/support/`** | `FAQPage` | Convert the Zeroed & RankUp Chess FAQ bullets into structured `FAQPage` JSON-LD. |
| **`KeyFacts.astro` & Opening Answers** | `SpeakableSpecification` | Add `speakable` CSS selectors (`.key-facts`, `.post-opening-answer`) on pillar articles and product pages to signal primary quotable summary blocks. |

### 4.3 AEO Content & Citation Moats
- **Standardize an "Answer Box" at the Top of Every Tool & Hub:** Every calculator and hub should display a crisp 40–60 word plain-English definition + formula right under the tool (above the long article) with a `"Verified [Month Year]"` line so AI engines extract Stillware as the canonical source.
- **Double Down on Original Empirical Benchmarks:** Your 6,750-game bot castling experiment (`/rankupchess/castle-early/`) and 1,200-game hanging-piece test (`/rankupchess/hanging-pieces/`) are **pure AEO gold** — LLMs heavily cite original numbers that exist nowhere else on the web. Replicate this for Zeroed (e.g., *5-year subscription cost benchmark across 12 budgeting apps, updated quarterly*) and Held (e.g., *Broker return-calculation discrepancy study: simple return vs. XIRR across 5 real deposit schedules*).
- **Add "Direct Comparison Facts" Tables with Consistent Columns:** Ensure every `"X Alternatives"` article uses identical column headers (`App`, `Pricing Model`, `5-Year Cost`, `Works Offline?`, `Bank Login Required?`, `Data Storage`, `Best For`) so AI scrapers reliably include Zeroed, RankUp Chess, or Held in comparison matrices.

---

## 5. High-Impact New Free Tools to Build (App Install & Newsletter Magnets)

All tools below run **100% client-side in the browser** (zero server cost, zero privacy compromise, reinforcing Stillware's local-first brand), have **high organic search intent**, and create a **natural "aha!" moment** that compels visitors to install Zeroed, RankUp Chess, or Held — or subscribe for new drops.

### 5.1 For Zeroed (Budgeting & Anti-Subscription)

| # | New Free Tool | Target Search Intent | How It Compels Zeroed Installs & Newsletter Signups |
|---|---|---|---|
| **1** | **Bank Statement CSV Previewer & Spending Categorizer** (`/tools/bank-statement-csv-analyzer/`) | *"analyze bank statement csv offline"*, *"private spending breakdown from csv"* | Visitors drop a bank CSV in the browser (100% local `FileReader`, zero network upload — prove it with an explicit "Turn off your Wi-Fi and test it" badge!). It instantly shows top merchants, recurring subscriptions, and monthly spend by category. **Bridge to Zeroed:** *"Zeroed imports CSV, PDF, OFX & QFX statements with automatic duplicate detection and rules — keep this view updated every month for $19.99 once."* |
| **2** | **Sinking Funds Calculator & Printable Planner** (`/tools/sinking-funds-calculator/`) | *"sinking funds calculator"*, *"sinking funds categories list uk/us"* | Pre-loaded with realistic annual irregulars (car MOT/repairs, insurance, Christmas, holidays, home maintenance, birthdays). Outputs the exact monthly transfer per envelope + 1-click **Printable Sinking Funds Tracker PDF**. **Bridge:** *"Track every sinking fund envelope with automatic rollover in Zeroed."* + Newsletter opt-in for seasonal budget checklists. |
| **3** | **Paycheck-to-Paycheck & Bi-Weekly Bill Splitter** (`/tools/paycheck-budget-calculator/`) | *"biweekly paycheck budget calculator"*, *"how to budget biweekly pay"* | Maps Paycheck 1 vs. Paycheck 2 (and flags the two "extra paycheck" months each year!) against bill due dates so users never get caught short mid-month. **Bridge:** Directly showcases Zeroed's **Bills Calendar** and **Safe-to-Spend Today** feature. |
| **4** | **Couples Fair Bill Split Calculator** (`/tools/couples-bill-split-calculator/`) | *"split bills by income calculator"*, *"fair bill split couples"* | Compares 50/50 vs. proportional-to-income splitting for rent, groceries, and shared bills, with a shareable hash URL (`Copy link for your partner`). **Bridge:** Mentions Zeroed's household Google Drive sync + honest note on how two people can share one budget. |
| **5** | **Budgeting App 5-Year Cost Switcher Calculator** (`/tools/budget-app-cost-calculator/`) | *"ynab cost over 5 years"*, *"monarch money vs ynab cost"* | Select your current budgeting app(s) (YNAB, Monarch, Quicken, EveryDollar, Copilot, PocketSmith, Goodbudget) to see 1-, 3-, 5-, and 10-year rent + opportunity cost if invested at 7%. **Bridge:** One-click switch guide (`/blog/switch-from-ynab-to-zeroed/`) + Zeroed 34-day trial. |

### 5.2 For RankUp Chess (Kids, Parents & Schools)

| # | New Free Tool | Target Search Intent | How It Compels RankUp Chess Installs & Newsletter Signups |
|---|---|---|---|
| **6** | **Interactive 5-Puzzle Kids Chess Warm-Up (Browser)** (`/tools/kids-chess-puzzles-online/`) | *"easy chess puzzles for kids"*, *"mate in 1 puzzles for beginners"* | 5 progressive, friendly mate-in-1 & capture puzzles right in the browser using RankUp's Sing-Along SVG board — no login, no ads, instant confetti on solve. After Puzzle 5: *"Want 30,000+ offline puzzles + voiced lessons? Download RankUp Chess free."* + Newsletter signup for monthly printable puzzle packs. |
| **7** | **"Which Chess Level Is My Child?" 60-Second Finder** (`/tools/kids-chess-level-quiz/`) | *"what elo is a beginner child chess"*, *"how to know child chess level"* | 6 quick questions (or 3 mini-positions) that recommend the exact starting RankUp Chess land, matching bot friend (e.g., *Baby Bean* vs. *Pip the Pawn* vs. *Origami Ollie*), and a tailored **free printable PDF pack** for their level. |
| **8** | **Printable Chess Tournament Bracket & Scoresheet Generator** (`/tools/chess-tournament-bracket-generator/`) | *"printable chess tournament bracket"*, *"round robin chess chart for kids"* | Parents or school chess club teachers type 4–16 player names (stays in browser!) and click **Print Round-Robin / Swiss Pairing Sheet + Scoresheets** (auto-stamps subtle `/play/` QR code to RankUp Chess!). Huge word-of-mouth virality in school clubs and family game nights. |

### 5.3 For Held (Investors & Net Worth Trackers)

| # | New Free Tool | Target Search Intent | How It Compels Held Installs & Newsletter Signups |
|---|---|---|---|
| **9** | **True Investment Return (XIRR) Calculator** (`/tools/xirr-return-calculator/`) | *"xirr calculator online"*, *"money weighted return calculator"* | Users enter 3–12 deposit/withdrawal dates + current portfolio value; browser computes exact **XIRR** alongside naive simple return and shows why broker percentage screens mislead investors who drip-feed monthly. **Bridge:** *"Stop rebuilding XIRR in spreadsheets — Held calculates XIRR and TWR automatically across all your brokers from CSV."* |
| **10** | **Smart "New Cash" Portfolio Rebalancer** (`/tools/portfolio-rebalancing-calculator/`) | *"portfolio rebalancing calculator without selling"*, *"etf buy only rebalance calculator"* | Enter current holdings, target % weights (e.g., 80% Global Equity / 20% Bonds), and this month's new cash contribution → outputs the penny-exact buy plan to restore balance **without selling or triggering capital gains tax**. **Bridge:** Literally lets visitors test Held's flagship feature in 30 seconds! |
| **11** | **Coast FIRE & Safe Withdrawal Rate (4% Rule) Calculator** (`/tools/coast-fire-calculator/`) | *"coast fire calculator uk us"*, *"when can i stop contributing to retirement"* | Interactive sliders for age, current portfolio, monthly contribution, expected return, inflation toggle (today's money), and target retirement spend — directly mirrors Held's Wealth & FIRE Sandbox. **Bridge:** CTA to `/held/` + waitlist/newsletter signup. |
| **12** | **Investment Fee Drag (OCF / Platform Fee) Calculator** (`/tools/investment-fee-drag-calculator/`) | *"investment fee calculator uk"*, *"how much do fund fees cost over 20 years"* | Compares 0.15% low-cost ETF vs. 0.45% platform + 0.85% active fund over 10–30 years in `$ / £ / €`. **Bridge:** Shows how Held tracks trailing 12-month fee drag automatically without charging a recurring tracker subscription. |

---

## 6. High-Intent New Articles & Content Clusters to Publish

All 20 topics below were cross-checked against all **151 existing blog posts** to guarantee **zero keyword cannibalization** (`CLAUDE.md` Rule 4). Every article should follow the answer-first format (`KeyFacts`/opening answer, verified date, comparison table, `FAQPage` schema, `1600×900` `.webp` hero, and contextual `AppFirst`/`RankupDownloads`/`NewsletterSignup`).

### 6.1 Zeroed Commercial & Practical Budgeting Cluster (8 Articles)
1. **PocketSmith & Copilot Money Alternatives Without a Subscription (2027)** — captures high-ARPU Apple/Mac/power-user switchers paying $95–$169/yr.
2. **Rocket Money & Simplifi Alternatives With One-Time Pricing (2027)** — huge Jan–Mar search volume from users annoyed by rising Quicken Simplifi & Rocket Money fees.
3. **Actual Budget vs. Buckets vs. Zeroed: Honest Comparison for Pay-Once Budgeters (2027)** — directly targets the exact Reddit/HackerNews/r/selfhosted privacy-first audience (who already reject YNAB).
4. **Best Offline Budget App for iPhone & iPad (No Account, No Bank Sync)** — fills the missing mobile companion to your ranking Windows & Mac offline guides.
5. **Best Offline Budget App for Android Without Subscription or Ads** — mirrors the Android/Google Play search cluster.
6. **How to Budget Without Linking Your Bank Account (The 10-Minute Weekly Routine)** — tackles the #1 objection preventing YNAB/Mint users from switching to Zeroed (includes CSV/PDF import workflow + Zeroed screenshots).
7. **How to Budget on Bi-Weekly Paychecks (Plus What to Do With the 2 Extra Paychecks)** — massive evergreen US/CA search volume, pairs directly with the new Paycheck Budget Calculator.
8. **How to Do a 15-Minute Sunday Money Reset (With Free Printable Checklist)** — builds habit retention + newsletter signups + printable downloads.

### 6.2 RankUp Chess Parents, Teachers & Empirical Studies Cluster (6 Articles)
9. **Chess.com vs. ChessKid vs. Lichess vs. RankUp Chess for Kids (2027 Safety & Cost Audit)** — high-intent parent comparison covering chat safety, ads, offline travel play, and 5-year subscription cost ($0–$295+ vs. pay-once).
10. **Best Offline Chess Apps for Road Trips, Flights & No-Wi-Fi Travel** — huge seasonal intent (school holidays, summer travel, Easter, Christmas) where RankUp's 100% offline architecture wins decisively.
11. **What Age Should a Child Learn Chess? Realistic Milestones From Age 4 to 12** — top-of-funnel parent traffic that feeds naturally into `/rankupchess/first-week/` and `/rankupchess/sing-along/`.
12. **How to Start a Primary School Chess Club (Free 6-Week Curriculum & Printable Pack)** — B2B2C multiplier targeting UK/US primary teachers, linking directly to `/rankupchess/schools/` and `/rankupchess/schools/chess-week/`.
13. **We Tested Scholar's Mate Against 12 Bot Levels (6,000 Games): When Does It Stop Working?** — original empirical AEO study following the exact winning formula of `/rankupchess/castle-early/`!
14. **How to Stop Blundering Pieces in Chess: The 3-Question Kid-Friendly Checklist** — high-search beginner query bridging directly to `/rankupchess/hanging-pieces/` and RankUp Chess's puzzle islands.

### 6.3 Held Investor & Net Worth Cluster (6 Articles — Essential Pre/Post-Launch Authority)
15. **Money-Weighted Return (XIRR) vs. Time-Weighted Return (TWR): Which One Should You Track?** — foundational AEO explainer pairing with the new XIRR Calculator and Held's core value prop.
16. **Best Investment Portfolio Trackers for UK Investors (ISA, SIPP & GIA) With No Subscription** — targets Vanguard UK, Hargreaves Lansdown, AJ Bell, Trading 212, and interactive investor users (all built-in Held CSV presets!).
17. **Portfolio Performance vs. Held vs. Spreadsheets: Honest Local-First Comparison (2027)** — captures privacy-conscious investors who find Portfolio Performance's Java UI intimidating or want mobile + desktop parity.
18. **How to Track Multiple Brokers (Vanguard, Fidelity, IBKR, Trading 212) Without Open Banking** — directly addresses the "why not Plaid/Yodlee?" security concern.
19. **How to Rebalance Your Portfolio Without Selling (The New-Cash Method)** — links directly to the new Smart Rebalancer tool and Held's built-in feature.
20. **How to Calculate Your True Net Worth (Pensions, Property, Mortgages & Cash Included)** — bridges `/tools/net-worth-calculator/` visitors directly into Held's long-term net worth tracking.

---

## 7. Newsletter & App-Install Conversion System (Zero-Dark-Pattern Growth)

Stillware's newsletter conversion rate is low (~0.1% historically) **not** because visitors dislike Stillware, but because:
1. Almost every prompt says the vague phrase **"Join the Rebellion"** instead of stating a tangible monthly benefit.
2. **0 of 10 calculator pages** have an in-page newsletter form.
3. Printable downloaders get the PDF instantly (great!), but there is **no post-click micro-invitation** at the exact moment of peak delight.

### Concrete, Ethical Conversion Upgrades
1. **Replace Generic "Join the Rebellion" With Topic-Matched Promises:**
   - *Budgeting pages & calculators:* **"Get our free monthly printable budget sheets + 1 reminder before Zeroed's $19.99 founder price ends (14 Feb 2027)."**
   - *Chess & parent pages:* **"Get 1 free printable chess puzzle pack every month — no spam, no tracking pixels."**
   - *Investing & Held pages:* **"Get Held v1.0 launch access, founder pricing ($44.99), and our offline XIRR checklist."**
2. **Add Post-Download Non-Blocking Micro-Prompt on Printables:**
   - Keep every PDF 100% free and instant. When a visitor clicks any `.pdf` download button, smoothly reveal a subtle inline card right below the button: *"Your PDF is downloading! Want a quick email when we publish the next printable pack? (At most once a month.)"* — zero friction, 3×–5× higher conversion than a static sidebar form.
3. **Add `NewsletterSignup` to `ToolLayout.astro`:**
   - Render a clean, compact opt-in strip immediately after calculator results and before the FAQ section, tailored by tool category (Budgeting vs. Investing vs. Trades).
4. **Offer Free "Email + Printable" Starter Kits (Still Ungated on Site):**
   - Highlight 3 named bundles on `/newsletter/` and `/newsletter/confirmed/`:
     - *The Zero-Based Starter Kit* (Cash Envelope Ledgers + Zeroed 4-Page Getting Started Guide + Sinking Funds Sheet)
     - *The Family Chess Starter Kit* (50 Chess Vision Puzzles + Grown-Up vs. Child Race Sheets + First-Week Plan)
     - *The Offline Investor Kit* (XIRR Guide + Rebalancing Checklist + Held Launch Alert)
5. **Stamp QR Codes on ALL Remaining Printables:**
   - You already stamped `/play/` QR codes onto the top 7 chess PDFs (2 Jan 2027). Extend this same clean vector QR loop to:
     - `/printables/cash-envelope-ledgers-a4.pdf` & `letter.pdf` → `stillwareltd.com/z/envelopes/` (Zeroed)
     - `/guides/zeroed-getting-started-guide.pdf` → `stillwareltd.com/zeroed/`
     - `/printables/chess-tournament-packing-list-*.pdf` → `stillwareltd.com/play/`
     - Future printable tournament brackets & sinking-fund sheets.

---

## 8. Prioritized 90-Day Execution Plan

### Phase 1 — Quick Wins & Structural Hygiene (Days 1–14)
- [x] Fix Astro scoped-CSS video iframe shrink bug on `/zeroed/`, `/videos/zeroed/`, `/videos/rankupchess/`.
- [ ] Wrap `<slot />` in `<main id="main-content">` + skip link in `Layout.astro`; fix mobile nav ARIA/Escape key; compact fixed header height (~72 px).
- [ ] Fix 3+1 orphan grids on `/zeroed/` (`.direct-downloads-grid`) and `/` (`.guide-hubs`); fix all 7 heading-level skips.
- [ ] Fix `/tools/` misleading `"sent straight to your inbox"` copy; add the 5 missing Jan 2027 guides to `/budgeting/`.
- [ ] Update `/llms.txt` (add Held, fix RankUp duplicate sentence) and create `/llms-full.txt`.
- [ ] Trim all 16 titles > 60 chars and 24 descriptions > 160 chars (logging protected pages in `seo/CHANGES.md`); refresh the 8 stale 2025/2026 blog titles; fix `what-is-local-first-software-movement-guide-2026` frontmatter.
- [ ] Replace the 2 undersized 640px hero images (`best-offline-chess-app-for-kids`, `how-zeroed-encrypts-your-data`) and ship 6 `1200×630` cluster default `og:image` cards (clearing 68 square-logo fallbacks).
- [ ] Add `BreadcrumbList` to all 33 missing indexable pages + security headers in `netlify.toml`.
- [ ] Centralize Zeroed's 14 Feb 2027 price rollover into `src/data/zeroed-pricing.ts`.

### Phase 2 — High-Impact UX, AEO & Conversion Upgrades (Days 15–45)
- [ ] Upgrade `/blog/` with topic filter tabs, instant client-side search, updated hero copy, and pagination/load-more.
- [ ] Add `NewsletterSignup` (cluster-tailored) to `ToolLayout.astro`, plus post-download micro-prompt on printable PDFs and topic-specific copy replacing generic `"Join the Rebellion"`.
- [ ] Migrate `saas-vs-ownership-simulator` and `true-hourly-wage-calculator` to `ToolLayout.astro` (multi-currency, full guide prose, FAQs, `WebApplication` schema).
- [ ] Add SVG visual charts + live auto-calc + shareable hash URLs + print summary to top calculators (`50/30/20`, `zero-based`, `debt-payoff`, `emergency-fund`).
- [ ] Add `FAQPage` schema to top 15 missing pillar articles (starting with `zeroed-vs-ynab-2026`, `switch-from-ynab-to-zeroed`, `zero-based-budgeting-explained-simply`, `best-offline-chess-puzzles-for-kids`); add `HowTo` schema to app guides and `VideoObject`/`ItemList` to `/zeroed/` and `/videos/*`.
- [ ] Upgrade `/` (multi-product hero + Founder Note + Held spotlight), `/apps/` (comparison table), `/held/` (screenshots + Buttondown waitlist), `/zeroed/` (interactive competitor cost toggle + carousel tabs + sticky trial bar), and `/rankupchess/` (interactive 1-move checkmate puzzle!).
- [ ] Upgrade `/press/` (add RankUp Chess & Held + update Zeroed v1.3.0 note) and `/support/` (add Held, `FAQPage` schema, licence-key resend widget).

### Phase 3 — New Free Tools & High-Intent Content Engine (Days 46–90)
- [ ] Ship **Phase 3A Free Tools (Zeroed + Held):** *Sinking Funds Calculator & Printable*, *Bank Statement CSV Local Analyzer*, *True Investment Return (XIRR) Calculator*, *Smart New-Cash Portfolio Rebalancer*.
- [ ] Ship **Phase 3B Free Tools (RankUp Chess):** *Interactive 5-Puzzle Kids Chess Warm-Up*, *Printable Chess Tournament Bracket Generator*, *Kids Chess Level Finder*.
- [ ] Publish first 12 priority articles (4 Zeroed switchers/guides, 4 RankUp Chess parent/school/empirical studies, 4 Held UK/US investor guides) with full AEO schema, comparison tables, and `AppFirst` / `RankupDownloads` CTAs.
- [ ] Measure 28-day post-change impact in Google Search Console (CTR & impressions), Umami (`store_click`, `printable_download`, `newsletter_signup`), Buttondown subscriber velocity, and App Store / Play / Paddle conversions.
