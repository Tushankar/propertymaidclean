/**
 * Page text that is not part of a typed content model, keyed by page and section.
 * The value here is the default wording; an edit in the website editor is stored
 * in `CmsData.copy` under the same key. `{rating}`, `{count}`, `{phone}`,
 * `{mobile}`, `{shortName}` and `{services}` are filled in when the page is shown.
 */
import { ABOUT_CONTENT, CONTACT_PAGE_CONTENT, GET_QUOTE_CONTENT, PRICING_FACTORS, REVIEWS_PAGE_CONTENT } from "./pages";
import { CASE_STUDIES, SERVICE_PROSE, SERVICE_WHY_US } from "./services";

/** `["a", "b"]` under `prefix` becomes `prefix.1`, `prefix.2`. */
const numbered = (prefix: string, values: readonly string[]) =>
  Object.fromEntries(values.map((value, i) => [`${prefix}.${i + 1}`, value]));

export const PRICING_FAQS = [
  {
    question: "Are these fixed final prices?",
    answer:
      "The figures shown above are the published starting rates from Properties Maid Clean's current website. Your exact quote depends on property size, condition, frequency, location, and optional extras — always confirmed before any work begins.",
  },
  {
    question: "Why don't Post-Construction and Window Cleaning show a starting price?",
    answer:
      "The current Properties Maid Clean website does not publish a fixed starting price for Post-Construction Cleaning or Window Cleaning, so we do not invent one. Request a free quote for a tailored price.",
  },
  {
    question: "Is there a long-term contract?",
    answer: "No — Properties Maid Clean offers flexible arrangements with no long-term contracts.",
  },
  {
    question: "Are cleaning quotes free?",
    answer:
      "Yes. All quotes are provided free of charge, no obligation, and are valid for 30 days from the date of issue (per our Terms & Conditions).",
  },
];

export const COPY_DEFAULTS: Record<string, string> = {
  // Header, footer and trust bar (shown on several pages)
  "global.header.promise": "Fully Insured & 100% DBS Checked",
  "global.header.button": "Book Now",
  "global.footer.about":
    "Professional property cleaning services you can trust. Fully insured, DBS-checked, and dedicated to spotless results.",
  "global.trust.1.label": "Fully Insured",
  "global.trust.1.sub": "Public liability cover",
  "global.trust.2.label": "100% DBS Checked",
  "global.trust.2.sub": "Vetted cleaning team",
  "global.trust.3.label": "Re-Clean Guarantee",
  "global.trust.3.sub": "We put it right free",
  "global.trust.4.label": "Same Allocated Cleaner",
  "global.trust.4.sub": "Consistent visits",
  "global.trust.5.label": "{rating}★ Google Rating",
  "global.trust.5.sub": "{count} verified reviews",
  "global.trust.6.label": "Mon–Sun, 8am–8pm",
  "global.trust.6.sub": "7-day availability",

  // Before and after results (home and services)
  "beforeafter.kicker": "Client Results",
  "beforeafter.heading": "Real Before & After Results",
  "beforeafter.subheading": "See the difference we make for our customers across London and the Home Counties.",
  "beforeafter.button": "Get a Free Quote for Your Property",
  ...Object.fromEntries(
    CASE_STUDIES.flatMap((study, i) =>
      (["service", "location", "result", "before", "after", "quote", "author"] as const).map((key) => [
        `beforeafter.${i + 1}.${key}`,
        study[key],
      ])
    )
  ),

  // Home
  "home.hero.primary": "Book a Clean Online",
  "home.hero.secondary": "Meet Our Cleaners",
  "home.hero.whatsapp": "WhatsApp",
  "home.awards.kicker": "Award-Winning & Recognised",
  "home.services.kicker": "What We Offer",
  "home.services.all": "Explore All {services} Services",
  "home.services.pricing": "View Published Pricing",
  "home.whyus.kicker": "Our Promise",
  "home.whyus.link": "About our team",
  "home.whyus.counties": "Counties covered",
  "home.pricing.kicker": "Transparent Rates",
  "home.pricing.heading": "Published Starting Prices",
  "home.pricing.subheading":
    "Confirmed upfront before any work begins. Post-construction and window cleaning are custom quoted.",
  "home.pricing.link": "See full pricing guide",
  "home.reviews.heading": "What Our Clients Say",
  "home.reviews.subheading": "Real verified feedback — {rating}★ average across {count} Google reviews.",
  "home.cta.whatsapp": "WhatsApp Us",
  "home.areas.kicker": "Service Coverage",
  "home.areas.heading": "Areas We Serve",
  "home.areas.subheading":
    "Professional cleaning services across London and the Home Counties. Click your area for local details, published rates, and availability.",
  "home.areas.towns": "Dedicated Town & London Area Pages",
  "home.booking.heading": "Book Your Clean Online",
  "home.booking.subheading": "Request a free, no-obligation quote in minutes — available 7 days a week.",

  // About
  "about.hero.kicker": "Our Story",
  "about.story.kicker": "How We Started",
  "about.story.button": "Get in Touch",
  "about.story.image": "/images/home-hero.jpg",
  "about.story.badgeTitle": "DBS Checked",
  "about.story.badgeText": "Every team member",
  "about.values.kicker": "Our Values",
  "about.values.heading": ABOUT_CONTENT.values.heading,
  "about.team.kicker": "The People Behind the Clean",
  ...numbered("about.team.badge", ["DBS Checked", "Fully Insured", "Fully Trained"]),
  "about.areas.heading": "Our Services & Areas",
  "about.areas.subheading": "We provide professional cleaning services across London and the Home Counties.",
  "about.areas.services": "View All Services",
  "about.areas.reviews": "Read Our Reviews",
  "about.cta.heading": ABOUT_CONTENT.cta.heading,
  "about.cta.subheading": ABOUT_CONTENT.cta.subheading,
  "about.cta.button": ABOUT_CONTENT.cta.buttonText,

  // Contact
  "contact.form.heading": CONTACT_PAGE_CONTENT.form.heading,
  "contact.form.subheading": CONTACT_PAGE_CONTENT.form.subheading,
  "contact.details.heading": "Contact Details",
  "contact.details.areas": "Areas We Cover",
  "contact.details.officeLabel": "Office note from live contact page:",
  "contact.whyus.heading": "Why Choose Us",
  ...numbered("contact.whyus.point", CONTACT_PAGE_CONTENT.whyUsPoints),

  // Get a quote
  "quote.hero.kicker": "Booking & Quote Request",
  "quote.sidebar.heading": GET_QUOTE_CONTENT.sidebarHeading,
  "quote.sidebar.hours": "Opening Hours",
  "quote.guarantees.heading": "Booking Guarantees",
  ...numbered("quote.guarantees.point", [
    "Free, no-obligation quotes valid for 30 days",
    "Fully insured & 100% DBS-checked cleaners",
    "Re-clean satisfaction guarantee",
    "No long-term contracts",
  ]),

  // Services
  "services.hero.kicker": "What We Offer",
  "services.hero.heading": "Professional Cleaning Services",
  "services.hero.subheading":
    "Trusted, reliable cleaning across London and the Home Counties. From regular home cleans to specialist deep cleans — we've got you covered.",
  "services.hero.primary": "Get a Free Quote",
  "services.hero.secondary": "View Published Prices",
  ...numbered("services.intro", SERVICE_PROSE),
  "services.why.heading": "Why Choose {shortName}?",
  ...numbered("services.why.title", SERVICE_WHY_US.map((item) => item.title)),
  ...numbered("services.why.text", SERVICE_WHY_US.map((item) => item.description)),
  "services.cta.heading": "Ready for a Spotless Clean?",
  "services.cta.subheading":
    "Get a free, no-obligation quote today. We serve London, Bedfordshire, Hertfordshire, Essex, Buckinghamshire, Berkshire, Cambridgeshire, Northamptonshire, and Oxfordshire.",
  "services.cta.button": "Get a Free Quote",
  "services.areas.heading": "Service Areas",
  "services.areas.subheading": "We provide all of the above services across London and the Home Counties.",

  // Pricing
  "pricing.hero.kicker": "Transparent Rates",
  "pricing.hero.heading": "Published Cleaning Prices",
  "pricing.hero.subheading":
    "No hidden fees. No long-term contracts. Just honest, competitive starting rates taken directly from Properties Maid Clean's live website.",
  "pricing.hero.button": "Get Your Exact Quote",
  "pricing.grid.noteTitle": "No invented prices:",
  "pricing.grid.note":
    "The 7 starting prices below are reproduced verbatim from Properties Maid Clean's county pages (and confirmed in the Hertfordshire 2026 cost guide). Post-Construction and Window Cleaning do not list fixed rates on the current site and are marked as custom quote only.",
  "pricing.factors.heading": "What Affects Your Final Quote?",
  "pricing.factors.subheading": "Based directly on Properties Maid Clean's published cost guides.",
  ...numbered("pricing.factors.title", PRICING_FACTORS.map((f) => f.title)),
  ...numbered("pricing.factors.text", PRICING_FACTORS.map((f) => f.detail)),
  "pricing.faq.heading": "Pricing FAQs",
  ...numbered("pricing.faq.question", PRICING_FAQS.map((f) => f.question)),
  ...numbered("pricing.faq.answer", PRICING_FAQS.map((f) => f.answer)),
  "pricing.quote.heading": "Request Your Free Quote",
  "pricing.quote.subheading": "Tell us about your property and we'll confirm your exact price upfront.",

  // Reviews
  "reviews.hero.kicker": REVIEWS_PAGE_CONTENT.kicker,
  "reviews.hero.heading": REVIEWS_PAGE_CONTENT.heading,
  "reviews.hero.subheading": REVIEWS_PAGE_CONTENT.subheading,
  ...numbered("reviews.hero.stat", REVIEWS_PAGE_CONTENT.stats.map((s) => s.label)),
  ...numbered("reviews.intro", REVIEWS_PAGE_CONTENT.prose),
  "reviews.list.heading": "Embedded Verified Google Reviews (9 of 156)",
  "reviews.list.subheading":
    "Only the 9 individual reviews publicly embedded on propertiesmaidclean.co.uk are shown below. View all 156 reviews directly on Google.",
  "reviews.list.button": "View all {count} reviews on Google",
  "reviews.request.heading": REVIEWS_PAGE_CONTENT.reviewRequest.heading,
  "reviews.request.subheading": REVIEWS_PAGE_CONTENT.reviewRequest.subheading,
  "reviews.request.caption": REVIEWS_PAGE_CONTENT.reviewRequest.qrCaption,
  "reviews.request.button": REVIEWS_PAGE_CONTENT.reviewRequest.button,
  "reviews.cta.heading": REVIEWS_PAGE_CONTENT.cta.heading,
  "reviews.cta.subheading": REVIEWS_PAGE_CONTENT.cta.subheading,
  "reviews.cta.primary": REVIEWS_PAGE_CONTENT.cta.primary,
  "reviews.cta.secondary": REVIEWS_PAGE_CONTENT.secondaryCta.secondary,
  "reviews.areas.heading": "We serve clients across London and the Home Counties",

  // Blog
  "blog.hero.kicker": "Journal & Guides",
  "blog.hero.heading": "Cleaning Tips & Advice",
  "blog.hero.subheading": "Expert cleaning tips, home care advice, and updates from the Properties Maid Clean team.",
  "blog.intro.1":
    "Welcome to the Properties Maid Clean blog — your go-to resource for practical cleaning tips, home care advice, and expert guidance from our professional cleaning team. Whether you are looking for the best way to tackle stubborn stains, how to prepare your home for an end of tenancy inspection, or how to keep your Airbnb property guest-ready between bookings, you will find helpful, actionable articles here.",
  "blog.intro.2":
    "Our team of experienced, DBS-checked cleaners serves London and the Home Counties — including Essex, Hertfordshire, Bedfordshire, Buckinghamshire, Berkshire, Cambridgeshire, Northamptonshire, and Oxfordshire.",
  "blog.intro.3": "Browse our latest articles below, or if you would like to book a professional clean, visit our",
  "blog.intro.link": "Get a Quote",
  "blog.intro.4": "page or call us on",
};
