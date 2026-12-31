# Backend plan: Properties Maid Clean

Status: **first version built on 31 December 2026**; see the README for how to run it. It differs from the plan below:

- Sign-in is built into the site (scrypt passwords, server sessions) instead of Supabase Auth, without two-step verification.
- Content is stored as one JSON document per section, and photos in the database, instead of the tables and file storage in section 3.
- Visitor figures are counted by the site itself instead of Plausible.
- Not built yet: email alerts, Turnstile, redirects for changed slugs, audit log, GrandRanker article import.

## 1. What to use

| Need | Choice | Why |
| --- | --- | --- |
| Database | Postgres on Supabase, EU/UK region | One provider for database, sign-in and file storage |
| Queries and migrations | Drizzle | Typed; matches the existing TypeScript models |
| Sign-in | Supabase Auth, with two-step verification | No password handling in our code |
| Files | Supabase Storage, one public and one private bucket | Applicant documents stay private |
| Email | Resend | Alerts to the owner, confirmations to customers |
| Spam protection | Cloudflare Turnstile and rate limits | Public forms will be attacked |
| Visitor analytics | Plausible | No cookies. GA4 also works, but needs consent first |

## 2. How it fits together

```text
Public pages ──> getPublicContent()  ──cached, tagged──┐
                 (src/lib/content/repository.ts)       │
Admin screens ─> Server Actions ─> data access layer ──┼──> Postgres
                 (check user, validate, log)           │
Public forms ──> Server Actions (limit, validate) ─────┘──> Resend email
```

- **One read point.** Metadata, structured data, sitemap, robots and `llms.txt` already call `getPublicContent()`. The backend replaces its body with a database read.
- **Edits go live without a rebuild.** Cache each read with `unstable_cache` and a tag (`content:services`, `content:blog`, and so on). After saving, the Server Action calls `updateTag`. Route handlers use `revalidateTag(tag, { expire: 0 })`.
- **Customer data stays on the server.** `PublicContent` never includes bookings, enquiries or applications. Admin screens fetch those per request, after a permission check.

## 3. Data model

The TypeScript interfaces in `src/data` are the starting schema. Every table has `id`, `created_at` and `updated_at`.

| Table | Main fields | Comes from |
| --- | --- | --- |
| `users` | email, role (`owner`, `editor`) | `AdminSession` |
| `site_settings` | one row: contact, address, hours, rating | `SiteSettingsModel` |
| `page_content` | page key, JSON validated per page, draft and published copies | `home`, `about`, `contactPages`, `highlights` |
| `services` | slug (unique), title, description, features, price in pence, unit, custom-quote flag, image, SEO overrides, sort order | `ServiceItem` |
| `areas` | slug (unique), type (county or town), parent, copy, nearby areas, meta | `CountyLocation`, `TownLocation` |
| `blog_posts` | slug (unique), title, body, category, tags, image, SEO fields, status, publish date, source URL | `BlogPost` |
| `reviews`, `faqs` | author, rating, text, area, service; question, answer, order | `GoogleReview`, `FaqItemModel` |
| `seo_pages` | path (unique), title, description, keywords, social image, schema type, noindex, in sitemap, AI summary | `SeoPageConfig` |
| `ai_settings` | `llms.txt`, robots text, analytics ID | `AiVisibilityConfig` |
| `media` | storage path, alt text, size, uploader | `MediaAssetItem` |
| `enquiries` | name, email, phone, message, type (contact or quote), status | `EnquiryRecord` |
| `bookings` | reference, customer, address, service, schedule, estimate, status, cleaner | `BookingRecord` |
| `notes` | record type and id, author, text | replaces `adminNote`, keeps reply history |
| `staff_applications` | applicant details, areas, services, availability, declared checks, status | `StaffApplication` |
| `cleaners` | name, bio, photo, areas, services, rating, status | `CleanerProfile` |
| `cleaner_checks` | cleaner, check type, verified by, date, expiry | replaces the four true/false badges |
| `redirects` | old path, new path | written automatically when a slug changes |
| `audit_log` | who, what, when | new |

Store money in pence as integers. Keep the price label (`£25`) as display text only.

## 4. Sign-in and security

- Email and password plus two-step verification. No public sign-up; the owner invites others.
- Session in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie.
- `src/proxy.ts` redirects signed-out visitors away from `/admin`. This is a convenience check only.
- **Every** admin action and query also calls `requireUser(role)` in the data access layer.
- Row Level Security on all tables. The service key never reaches the browser.
- Validate every input on the server with `zod`, starting from `src/lib/content/validation.ts`.
- Lock sign-in after repeated failures. Record admin changes in `audit_log`.

## 5. What each admin feature needs

The current `useCms()` methods map directly to Server Actions.

| Feature | Server Actions | Extra server work |
| --- | --- | --- |
| Pages | `updateSite`, `updateHome`, `updateAbout`, `updateContactPages` | Draft, preview, publish |
| Services and prices | `upsertService`, `deleteService` | Unique slug; redirect or 410 on delete |
| Areas | `upsertCounty`, `upsertTown`, `deleteTown` | One dynamic route replaces the 18 `cleaning-*` folders, so new towns get a real URL |
| Enquiries and quotes | `updateEnquiry`, `addNote`, `deleteEnquiry` | Optionally send the reply by email from the admin |
| Bookings | `updateBooking`, `deleteBooking` | Status rules; warn when a cleaner is double-booked |
| Staff | `approveApplication`, `rejectApplication`, `upsertCleaner`, `deleteCleaner` | Approval creates a profile with no check badges |
| Blog | `upsertPost`, `deletePost`, `importGrandRanker` | Schedule publishing; sanitise content; RSS from the database |
| SEO | `upsertSeoPage`, `updateAiVisibility` | Refuse a robots rule that blocks the whole site unless confirmed |
| Testimonials | `upsertReview`, `deleteReview`, `upsertFaq`, `deleteFaq` | Record where each review came from |
| Analytics | `getAnalytics(range)` | See section 8 |
| Images | `createUploadUrl`, `deleteMedia` | Check type and size, resize, require alt text |

Lists need server-side search, filtering and paging. Saving should reject a change if someone else saved first (compare `updated_at`).

## 6. Public forms

| Form | Saves to | Server does |
| --- | --- | --- |
| Contact | `enquiries` | Email the owner, acknowledge the sender |
| Get a quote | `enquiries` and `bookings` | Same |
| Book online | `bookings` | **Recalculate the estimate from database prices**, issue the reference |
| Join our team | `staff_applications` | Upload the photo to the private bucket |

All four: Turnstile, rate limit, server validation, consent time recorded, and a clear error if saving fails. Never show success for a request that was not stored.

## 7. Business rules

- Booking status: `new → quoted → confirmed → assigned → completed`. `cancelled` is allowed from any step before `completed`.
- A DBS, insurance, vetting or right-to-work badge appears publicly only when `cleaner_checks` holds a verification that has not expired. An applicant's own declaration does not count.
- Sample records used to demonstrate the admin are never imported into the real database.
- Drafts return 404 to the public.

## 8. Analytics

- Enquiry, booking and conversion charts come from our own tables, so they are exact.
- Visitor numbers come from the Plausible API, cached for an hour.
- Funnel: visitors → enquiries and bookings → quoted → confirmed → completed.
- Send no names, emails or phone numbers to the analytics provider.

## 9. Moving the GrandRanker articles

1. Export from the GrandRanker host if it offers it; otherwise fetch the 33 listed URLs.
2. Convert each to the blog format, copy its images to our storage, and save it as a **draft**.
3. The owner reviews and publishes.
4. Redirect each old `blog.` URL to its new address. This needs access to the subdomain's DNS or hosting.

## 10. Personal data (UK GDPR)

- Proposed retention: unconverted enquiries 12 months, rejected applications 6 months, booking records 6 years for accounts. The owner should confirm.
- Admin can export or delete one person's records.
- DBS and right-to-work documents are sensitive. Record that a check was made, by whom and when. Keep a copy of the document only if the law requires it.
- Update the privacy policy to name Supabase, Resend and the analytics provider, and check ICO registration.

## 11. Build order

| Phase | Delivers | Done when |
| --- | --- | --- |
| 1. Foundation | Database, migrations, seed from `src/data`, sign-in | A signed-out request to any admin data is refused |
| 2. Leads | Four forms, enquiries, bookings, email | A form sent from a phone appears in the admin on a laptop |
| 3. Content | Content tables, image uploads, cache refresh | A price change is live on the site without a deploy |
| 4. Staff | Applications, cleaners, checks | Approving shows a profile with only verified badges |
| 5. Blog and SEO | Publishing, redirects, GrandRanker import | Sitemap, `llms.txt` and RSS update on publish |
| 6. Analytics | Charts and visitor data | Figures match the database |
| 7. Launch | Backups tested, monitoring, data export | A restore has been rehearsed |

Test sign-in and permissions, form submission, and publishing end to end in each phase. Use separate development and production projects.

## 12. Changes to the frontend when the backend arrives

- Replace `getPublicContent()` with database reads.
- Feed `CmsProvider` from the server, and remove `localStorage`, `signInAdminStub` and the sample data.
- Delete `src/app/preview` and simplify `publicHref()`.
- Replace `public/feed.xml` with a route that reads published posts.
- Point the form handlers in `src/lib/form-handlers.ts` and `api-stubs.ts` at Server Actions.

Still fixed in code, so not editable in the admin yet: both landing pages, the supporting text on the pricing, reviews, contact and get-quote pages, privacy and terms, the before-and-after case studies, and the menus. `page_content` can hold these in phase 3.

## 13. Decisions needed from the owner

1. Is Supabase and Vercel hosting acceptable, and what monthly budget?
2. Sending email needs a `@propertiesmaidclean.co.uk` address. The current Gmail address cannot be used as the sender. Who controls the domain's DNS?
3. Should bookings sync with Jobber, or does this admin replace it?
4. Who else needs a login, and what may they change?
5. Are online payments wanted? They are not part of this plan.
