# Properties Maid Clean Ltd — Next.js Website Mirror & Redesign

A modern, mobile-first **Next.js App Router (TypeScript + Tailwind CSS)** frontend website for **Properties Maid Clean Ltd** mirroring `https://propertiesmaidclean.co.uk`, with improved visual design, WCAG AA contrast, responsive mobile UX, sticky quick-action bar, Core Web Vitals optimization, and structured SEO metadata/JSON-LD.

> **Frontend-only project:** No fake backend is simulated. Both the Quote/Booking form and the Contact form use real client-side `zod` validation and clearly stubbed async submit handlers in [`src/lib/form-handlers.ts`](src/lib/form-handlers.ts). On submit, users receive a formatted summary with one-click **WhatsApp** (`wa.me/447504825007`), **Email** (`mailto:propertiesmaidclean@gmail.com`), and **Copy Summary** actions.

---

## Backend Plan

No backend is built yet. [`BACKEND_PLAN.md`](BACKEND_PLAN.md) sets out how it will handle every admin feature: database, sign-in, public forms, blog migration, SEO, analytics, data protection, build phases and the decisions the owner still needs to make.

---

## Quick Start & Setup

### Prerequisites
- Node.js **20+** (built and verified on Node 24)
- npm **10+**

### Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Checks

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (eslint-config-next/core-web-vitals)
npm run build       # Production static/App Router build
npm run start       # Serve production build locally
```

---

## Tech Stack

- **Next.js 16 (App Router)** with `next/image`, `next/font/google` (`DM Sans` + `Inter`), `sitemap.ts`, `robots.txt` and `llms.txt` routes, and permanent redirects
- **React 19** + **TypeScript (strict mode)**
- **Tailwind CSS v4** with brand-aligned design tokens (`#C01F6F` WCAG AA berry-rose primary, `#256D7F` broom-matched teal accent, clean white/slate neutrals)
- **Zod** for accessible client-side form validation
- **Lucide React** icons

---

## Design, UX & SEO Improvements Over the Live Site

1. **Crisp WCAG AA Brand System:** Replaces low-contrast light pink (`#f773bc` on white) and grey/drop-shadow logo PNGs with a razor-sharp inline vector logo mark matching the client's pink house + teal broom + sparkles identity, plus WCAG AA+ contrast (`#C01F6F` primary, `#256D7F` teal).
2. **Cleaner Editorial Imagery:** Replaced the live site's garbled AI collage images (which had misspelled labels and inconsistent "Since 2005" wall signage) with clean high-resolution editorial photography already present on the live site (`home-hero.jpg`, `home-team.jpg`, `lp-pro-hero.jpg`, `lp-jan-hero.jpg`, `blog-*.jpg`, `svc-eot.jpg`, `qba-2025.png`, `tbr-luton-2026.svg`, `review-qr.png`), served locally through `next/image` (AVIF/WebP).
3. **Mobile Sticky Action Bar:** Fixed bottom quick bar on mobile (`< md`) with **Call** (`01582 283168`), **WhatsApp** (`07504 825007`), and **Free Quote** (`/get-quote`) with safe-area inset handling and footer bottom padding.
4. **Structured Data (JSON-LD) Fixes:**
   - Added **Berkshire** to homepage `areaServed` (omitted on the live site JSON-LD).
   - Added **Carpet & Upholstery Cleaning** and **Gardening Services** to `OfferCatalog` (omitted on the live site JSON-LD).
   - Added `LocalBusiness` + `ProfessionalService`, `WebSite`, `Service`, `FAQPage`, `BreadcrumbList`, and `BlogPosting` schemas.
5. **Fixed Live-Site Bugs:**
   - Added proper HTML anchor IDs for all 9 services on `/services` (including legacy `#regular-home-cleaning` alias).
   - Replaced broken `/#review-us` review CTA links on `/reviews` with the live Google Place URL (`place_id:ChIJZZKxinGKdkgRK_H0ioD5j8w`).
   - Fixed typo `"envoronments"` → `"environments"` on `/about`.
   - Standardised rating display to **4.5★ / 156 reviews** (see discrepancies section below).

---

## Complete Page Checklist (Mirrored vs New)

### Mirrored Pages (from `propertiesmaidclean.co.uk`)

| Route | Status | Source & Notes |
| --- | --- | --- |
| `/` | Mirrored + Redesigned | Hero, trust strip, team & 4.5★/156 reviews highlight, Quality Business Awards 2025 & Three Best Rated Luton 2026 badges, featured + all 9 services, Why Us, Before & After section, published rates snapshot, 6 Google reviews, 6 FAQs, areas grid, inline quote form, Share bar |
| `/services` | Mirrored + Enhanced | All 9 services verbatim with features, anchor IDs, published starting rates, 3 verbatim Before & After case studies, Why Us, CTAs, areas links, Share bar |
| `/pricing` | New dedicated route (mirrored data) | Compiles the **7 published rates** verbatim from the live county pages (`£25/hr` Regular/Office/Airbnb, `£30/hr` Deep/Gardening, `£149` EOT, `£150` Carpet). Post-Construction & Window Cleaning explicitly shown as custom quote only. Permanent redirect from `/prices` → `/pricing`. |
| `/reviews` | Mirrored + Enhanced | 4.5★ / 156 Google reviews / 150 five-star stats, all 3 prose paragraphs, all **9 embedded Google reviews** verbatim, downloaded QR code (`/images/review-qr.png`), working Google review link |
| `/about` | Mirrored + Enhanced | Story, values, team, stats (standardised to 4.5★), areas, CTA, typo fixed |
| `/blog` | Mirrored + Enhanced | Search, category/tag filters, 4 published + 1 draft main-site posts, plus a directory of all **33 companion articles** on `blog.propertiesmaidclean.co.uk` |
| `/blog/choose-commercial-cleaning-company` | Mirrored | Full verbatim article |
| `/blog/weekly-home-cleaning-cost-2027` | Mirrored | Full verbatim article |
| `/blog/end-of-tenancy-cleaning-cost-hertfordshire` | Mirrored | Full verbatim article |
| `/blog/find-reliable-cleaner-buckinghamshire` | Mirrored | Full verbatim article |
| `/blog/how-to-choose-cleaning-service` | Mirrored (Draft) | Present inside live bundle with `published: false`; kept with `noindex` + draft badge so nothing is lost |
| `/contact` | Mirrored + Stubbed UI | Validated Contact form (stubbed), full phone/mobile/WhatsApp/email/address, cleaning & office hours notes, 9 counties, Why Us |
| `/get-quote` | Mirrored + Replaced Embed | Accessible native Quote/Booking form (replaces blocked third-party Jobber iframe) with sidebar. Permanent redirect from `/quote` → `/get-quote`. (Dedicated multi-step booking wizard now lives at `/book`.) |
| `/cleaning-london` | Mirrored | Full verbatim London copy, nearby areas, pricing, 9 services, reviews, 6 FAQs, inline quote form, links to 6 new London area pages |
| `/cleaning-essex` | Mirrored | Full verbatim Essex copy |
| `/cleaning-hertfordshire` | Mirrored | Full verbatim Hertfordshire copy |
| `/cleaning-bedfordshire` | Mirrored | Full verbatim Bedfordshire copy + links to Luton, Dunstable & Bedford |
| `/cleaning-buckinghamshire` | Mirrored | Full verbatim Buckinghamshire copy |
| `/cleaning-berkshire` | Mirrored | Full verbatim Berkshire copy |
| `/cleaning-cambridgeshire` | Mirrored | Full verbatim Cambridgeshire copy |
| `/cleaning-northamptonshire` | Mirrored | Full verbatim Northamptonshire copy |
| `/cleaning-oxfordshire` | Mirrored | Full verbatim Oxfordshire copy |
| `/locations/[county]` (×9) | Mirrored (Redirects) | Permanent 301 redirects in `next.config.ts` to `/cleaning-[county]` (matching live site) |
| `/lp/professional-cleaning-services` | Mirrored | Campaign landing page (all 9 services, updated 4.5★/156 rating) |
| `/lp/january-clean-start` | Mirrored | Campaign landing page (4–31 Jan 2027 copy preserved) |
| `/privacy` | Mirrored (`noindex, follow`) | Full verbatim Privacy Policy |
| `/terms` | Mirrored (`noindex, follow`) | Full verbatim Terms & Conditions |
| `/feed.xml` | Mirrored | RSS feed updated with all 4 published main-site posts |
| `/sitemap.xml` & `/robots.txt` | Mirrored + Expanded | Dynamic Next.js App Router generators including all services, counties, towns, and published blog posts |

### New Pages Added

| Route | Type | Notes |
| --- | --- | --- |
| `/professionals` | New Housekeep-style page | Filterable cleaner directory (area, service, search), vetting trust section (DBS / Right-to-Work / Insured / Allocated Cleaner), **4 clearly labelled placeholder profiles** (no invented names, ratings, or reviews), and Join as Cleaner CTA. Reflects live edits & newly approved staff from `/admin`. |
| `/book` | New multi-step booking flow | Replaces Jotform! 4-step wizard (Area/Postcode → Service/Property/Frequency/Extras → Date/Time Slot/Cleaner Preference → Contact & Confirmation) with **instant price estimate calculated strictly from current published CMS prices**. Submits into local `/admin → Bookings` queue plus WhatsApp/Email/Copy actions. |
| `/join-our-team` | New staff registration flow | Replaces Jotform! Full application form (name, contact, postcode, areas, services, experience, availability, UK right-to-work, DBS status, own transport/supplies, photo upload preview compressed client-side). Submits as `pending` into `/admin → Staff Apps`; approving publishes live to `/professionals`. |
| `/admin` | New Owner Admin CMS (`noindex`) | Login UI (**stub auth — demo only, show/hide password toggle, no server security**) + mobile-responsive sidebar CMS with search, filters, validation & empty states: **Overview**, **Analytics** (live bookings/enquiries/content charts + honest empty-state GA4 slot — no fake visitor numbers), **Bookings** (date/time, cleaner assignment, status, notes), **Enquiries** (Contact vs Quote Requests, status, reply notes), **Staff Apps** (approve/reject + review note), **Cleaners** (CRUD + search/area/status filter), **Pages & Site** (Home text & hero/team image pickers, About, Contact & Quote copy, Global Site), **Services & Prices** (search, image picker, featured flag, custom-quote toggle), **Areas** (9 counties & towns, intro/nearby/SEO metadata), **Blog & Media** (search/filter, featured image picker, SEO fields, **GrandRanker 33-article draft-stub migration tool**), **Reviews & FAQs** (aggregate rating stats, area/service tags, search/rating filter), **SEO & AI** (meta titles/descriptions/keywords + SERP preview, JSON-LD schema viewer, sitemap.xml preview/download, `llms.txt` editor/download, GA4 ID, robots.txt draft), and **Settings & API** (JSON Export/Import & Reset). |
| `/llms.txt` | New AI visibility file | Editable under `/admin` → SEO & AI. Accurate machine-readable summary of business details, 9 services, published starting rates, 9 counties, 9 towns, 4.5★/156 reviews, awards, and core routes. |
| `/services/regular-cleaning` | New service detail page | Verbatim copy, `£25/hr`, `Service` + `FAQPage` + `BreadcrumbList` JSON-LD |
| `/services/deep-cleaning` | New service detail page | Verbatim copy, `£30/hr` |
| `/services/end-of-tenancy-cleaning` | New service detail page | Verbatim copy, `from £149` |
| `/services/post-construction-cleaning` | New service detail page | Verbatim copy, custom quote only |
| `/services/office-cleaning` | New service detail page | Verbatim copy, `£25/hr` |
| `/services/window-cleaning` | New service detail page | Verbatim copy, custom quote only |
| `/services/airbnb-cleaning` | New service detail page | Verbatim copy, `£25/hr` |
| `/services/carpet-cleaning` | New service detail page | Verbatim copy, `from £150` |
| `/services/gardening-services` | New service detail page | Verbatim copy, `£30/hr` |
| `/cleaning-luton` | New town page (Bedfordshire) | Grounded in Bedfordshire coverage & published rates; highlights **Three Best Rated Luton 2026** award |
| `/cleaning-dunstable` | New town page (Bedfordshire) | Grounded in Bedfordshire coverage & published rates |
| `/cleaning-bedford` | New town page (Bedfordshire) | Grounded in Bedfordshire coverage & published rates |
| `/cleaning-canary-wharf` | New London area page | Referenced directly in London `nearbyAreas` |
| `/cleaning-islington` | New London area page | Adjacent to registered office (`124 City Road, EC1V 2NX`) & referenced in London intro |
| `/cleaning-clapham` | New London area page | Referenced directly in London intro |
| `/cleaning-stratford` | New London area page | Referenced directly in London intro |
| `/cleaning-barnet` | New London area page | Referenced directly in London intro & `localDetail` |
| `/cleaning-ealing` | New London area page | Referenced directly in London intro & `localDetail` |

---

## Content That Could Not Be Accessed / Limitations

To remain strictly faithful to the brief (*"List any content you could not access"* and *"Do not invent prices, reviews or services"*):

1. **Embedded Jobber Work-Request Form:** `https://clienthub.getjobber.com/client_hubs/7b9f8bb4-a171-4a8f-837a-636ca445deb2/public/work_request/embedded_work_request_form?form_id=163077` returned **HTTP 403 Forbidden** during automated audit. It is replaced with a native, accessible Quote & Booking UI using stubbed handlers.
2. **Remaining 147 Google Reviews:** The live site states **156 Google reviews** (150 five-star ratings, 4.5★ average), but only **9 individual reviews** are embedded inside the live website bundle. All 9 are mirrored verbatim; the remaining 147 live on Google Maps and were not invented.
3. **Full Bodies of Companion Subdomain Articles (`blog.propertiesmaidclean.co.uk`):** 33 separate SEO articles are hosted on the companion subdomain `https://blog.propertiesmaidclean.co.uk` (powered by an external blog host). All 33 titles/URLs are indexed and linked from `/blog` so nothing is lost, but their full external article bodies were not copied into this repository.
4. **Published Prices for Post-Construction & Window Cleaning:** Neither service has a published fixed starting price on the live website; both are marked as **Custom quote** with no invented figures.
5. **Hero Background Video (`pages/home/hero-2`):** The live homepage references a Getty video slot (`https://blobby.wsimg.com/getty/videos/2225757392`). To maximise Core Web Vitals (LCP/payload) and avoid external streaming failure, this build uses the site's high-resolution local hero photograph (`home-hero.jpg`) via `next/image` with `priority`.
6. **Live Contact Backend Endpoint (`/api/contact/contact-us`):** Present only in the live site's server; stubbed cleanly in `src/lib/form-handlers.ts`.
7. **Live-Site Internal Content Discrepancies (Noted, Not Invented):**
   - `/about`, `/lp/professional-cleaning-services`, and the draft blog post still mention `4.4★` (or `157` reviews), whereas the homepage, `/reviews`, `/contact`, county pages, and JSON-LD schema state **`4.5★` / `156` reviews**. Standardised to `4.5★` / `156` per requirements.
   - `/contact` lists office hours as `Mon–Fri: 9am – 5pm / Sat–Sun: By appointment`, whereas Home, Quote, counties, and JSON-LD list `Mon–Sun: 8am – 8pm`. Both are shown clearly on `/contact`.
   - Uploaded service photos on the live site showed inconsistent `"Since 2005"` wall signs, while the logo says `"Since 2015"`. This build uses `"Since 2015"` from the official logo and clean unbranded editorial photos.

---

## Wiring Real Backend / Auth / Storage / Email Later

See [`BACKEND_PLAN.md`](BACKEND_PLAN.md) for the full plan. Public pages read their content through `getPublicContent()` in [`src/lib/content/repository.ts`](src/lib/content/repository.ts), which is the one place a database plugs in. Until then, admin edits are saved in the editing browser only and are not seen by other visitors.

All frontend-only persistence and integration boundaries are isolated cleanly in:
- [`src/lib/api-stubs.ts`](src/lib/api-stubs.ts) — `signInAdminStub`, `signOutAdminStub`, `submitBookingStub`, `submitEnquiryStub`, `submitStaffApplicationStub`, `saveCmsSnapshotStub`, `fetchAnalyticsOverviewStub`, `readImagePreviewCompressed`, `downloadCmsJson`, `downloadTextFile`
- [`src/components/CmsProvider.tsx`](src/components/CmsProvider.tsx) — `localStorage` + cross-tab `storage` sync store (swap for Postgres / Supabase / Sanity / Payload CMS + Next.js `revalidatePath()`)
- [`src/lib/form-handlers.ts`](src/lib/form-handlers.ts) — `submitQuoteRequest`, `submitContactMessage`

Replace those functions with:
1. **Auth:** Auth.js (NextAuth), Clerk, or Supabase Auth (HttpOnly cookies + server-side RBAC for `/admin`)
2. **Database:** Supabase Postgres / Neon + Drizzle or Prisma (tables for `bookings`, `enquiries`, `staff_applications`, `cleaners`, `services`, `areas`, `blog_posts`, `reviews`, `faqs`)
3. **File Storage:** Cloudflare R2 / AWS S3 / Cloudinary (signed uploads; keep DBS/ID docs private)
4. **Notifications & Payments:** Resend / Postmark email alerts, WhatsApp Business API, Jobber sync, and Stripe Checkout

---

## Project Structure

```text
src/
  app/
    layout.tsx, globals.css, not-found.tsx, sitemap.ts, favicon.ico
    robots.txt/route.ts, llms.txt/route.ts
    preview/[kind]/[slug]/           # Preview of items created in admin
    page.tsx                          # Home
    services/page.tsx, [slug]/page.tsx # All 9 services + detail pages
    pricing/page.tsx                  # Compiled published rates
    reviews/page.tsx                  # 4.5★ / 156 stats + 9 embedded reviews + QR
    about/page.tsx                    # Story, values, team, stats
    blog/page.tsx, [slug]/page.tsx    # Verbatim posts + 33 companion links
    contact/page.tsx                  # Contact UI + details
    get-quote/page.tsx                # Quote & booking UI
    privacy/page.tsx, terms/page.tsx  # Legal (noindex, follow)
    lp/professional-cleaning-services/page.tsx
    lp/january-clean-start/page.tsx
    cleaning-<county>/page.tsx        # 9 mirrored counties
    cleaning-<town>/page.tsx          # 9 new town / London area pages
  components/                         # Modular accessible UI components
  data/                               # Single-source-of-truth content modules
  lib/                                # SEO/JSON-LD builders & stubbed form handlers
    content/                          # Content layer read by public pages
public/
  images/                             # Local verified assets & award badges
  og-image.png, feed.xml
```
