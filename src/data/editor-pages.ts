/** What the website editor can change: each page, its sections and their fields. */
import { CASE_STUDIES } from "./services";

export type ItemField = { key: string; label: string; kind?: "textarea" | "stars" };

export type Field =
  | { type: "text" | "textarea" | "image"; path: string; label: string }
  /** A list of strings, such as paragraphs, that can be added to and removed. */
  | { type: "strings"; path: string; label: string; item: string; long?: boolean }
  /** A list of records with ids. */
  | { type: "items"; path: string; label: string; item: string; fields: ItemField[]; blank: Record<string, unknown> }
  /** Content that has its own admin screen. */
  | { type: "link"; screen: "services" | "areas" | "blog" | "reviews" | "seo"; label: string };

export interface EditorSection {
  id: string;
  label: string;
  fields: Field[];
  /** Cannot be switched off. */
  locked?: boolean;
}

export interface EditorPage {
  path: string;
  label: string;
  sections: EditorSection[];
}

const text = (path: string, label: string): Field => ({ type: "text", path, label });
const area = (path: string, label: string): Field => ({ type: "textarea", path, label });
const image = (path: string, label: string): Field => ({ type: "image", path, label });
const link = (screen: Extract<Field, { type: "link" }>["screen"], label: string): Field => ({ type: "link", screen, label });

/** Fixed-length copy: `prefix.1` to `prefix.n`. */
const each = (count: number, make: (n: number) => Field[]) =>
  Array.from({ length: count }, (_, i) => make(i + 1)).flat();

const TITLE_AND_TEXT: ItemField[] = [
  { key: "title", label: "Title" },
  { key: "description", label: "Text", kind: "textarea" },
];

const section = (id: string, label: string, fields: Field[], locked?: boolean): EditorSection => ({
  id,
  label,
  fields,
  locked,
});

const TRUST = section(
  "global.trust",
  "Trust bar",
  each(6, (n) => [text(`copy.global.trust.${n}.label`, `Badge ${n}`), text(`copy.global.trust.${n}.sub`, `Badge ${n}, small print`)])
);

const BEFORE_AFTER = section("global.beforeafter", "Before and after", [
  text("copy.beforeafter.kicker", "Small heading"),
  text("copy.beforeafter.heading", "Heading"),
  area("copy.beforeafter.subheading", "Subheading"),
  ...each(CASE_STUDIES.length, (n) => [
    text(`copy.beforeafter.${n}.service`, `Example ${n}: service`),
    text(`copy.beforeafter.${n}.location`, `Example ${n}: location`),
    text(`copy.beforeafter.${n}.result`, `Example ${n}: result label`),
    area(`copy.beforeafter.${n}.before`, `Example ${n}: before`),
    area(`copy.beforeafter.${n}.after`, `Example ${n}: after`),
    area(`copy.beforeafter.${n}.quote`, `Example ${n}: customer quote (real feedback only)`),
    text(`copy.beforeafter.${n}.author`, `Example ${n}: customer`),
  ]),
  text("copy.beforeafter.button", "Button"),
]);

/** Shown on every page. */
export const SITE_WIDE: EditorSection[] = [
  section(
    "global.header",
    "Header",
    [text("copy.global.header.promise", "Top strip message"), text("copy.global.header.button", "Button")],
    true
  ),
  section("global.footer", "Footer", [area("copy.global.footer.about", "About the business")], true),
  section(
    "global.business",
    "Business details",
    [
      text("site.name", "Legal business name"),
      text("site.shortName", "Short name"),
      text("site.phone", "Main phone"),
      text("site.mobile", "Mobile"),
      text("site.whatsappNumber", "WhatsApp number (starts 44, no spaces)"),
      text("site.email", "Email"),
      text("site.addressStreet", "Street address"),
      text("site.addressLocality", "Town or city"),
      text("site.addressPostcode", "Postcode"),
      text("site.serviceDays", "Cleaning days"),
      text("site.serviceTime", "Cleaning hours"),
      text("site.officeLine1", "Office note, line 1"),
      text("site.officeLine2", "Office note, line 2"),
      text("site.ratingValue", "Google rating"),
      text("site.ratingCount", "Google review count"),
      text("site.fiveStarCount", "Five-star review count"),
    ],
    true
  ),
];

export const EDITOR_PAGES: EditorPage[] = [
  {
    path: "/",
    label: "Home",
    sections: [
      section(
        "home.hero",
        "Hero",
        [
          text("home.welcome", "Line above the headline"),
          text("home.headline", "Headline"),
          text("home.headlineAccent", "Headline, coloured part"),
          area("home.subheading", "Subheading"),
          image("home.heroImage", "Photo"),
          text("copy.home.hero.primary", "Main button"),
          text("copy.home.hero.secondary", "Second button"),
          text("copy.home.hero.whatsapp", "WhatsApp button"),
          { type: "strings", path: "home.badges", label: "Badges", item: "Badge" },
          link("services", "The price card comes from your service prices."),
        ],
        true
      ),
      TRUST,
      section("home.highlights", "Team and review highlights", [
        image("home.teamImage", "Team photo"),
        text("home.highlightsHeading", "Heading"),
        text("home.highlightsSubheading", "Subheading"),
        {
          type: "items",
          path: "highlights",
          label: "Highlighted reviews (real reviews only)",
          item: "Review",
          fields: [
            { key: "name", label: "Customer" },
            { key: "quote", label: "Quote", kind: "textarea" },
            { key: "rating", label: "Stars", kind: "stars" },
          ],
          blank: { name: "", quote: "", rating: 5 },
        },
        text("home.highlightsCta", "Link text"),
      ]),
      section("home.awards", "Awards", [text("copy.home.awards.kicker", "Heading")]),
      section("home.services", "Services", [
        text("copy.home.services.kicker", "Small heading"),
        text("home.servicesHeading", "Heading"),
        area("home.servicesSubheading", "Subheading"),
        text("copy.home.services.all", "All services button ({services} is the count)"),
        text("copy.home.services.pricing", "Pricing button"),
        link("services", "Service cards, photos and prices are edited in Services and prices."),
      ]),
      section("home.whyus", "Why choose us", [
        text("copy.home.whyus.kicker", "Small heading"),
        text("home.whyUsHeading", "Heading"),
        area("home.whyUsSubheading", "Subheading"),
        { type: "items", path: "home.whyUsPoints", label: "Points", item: "Point", fields: TITLE_AND_TEXT, blank: { title: "New point", description: "" } },
        image("home.whyUsImage", "Photo"),
        text("copy.home.whyus.link", "Link text"),
        text("copy.home.whyus.counties", "Counties card label"),
      ]),
      BEFORE_AFTER,
      section("home.pricing", "Starting prices", [
        text("copy.home.pricing.kicker", "Small heading"),
        text("copy.home.pricing.heading", "Heading"),
        area("copy.home.pricing.subheading", "Subheading"),
        text("copy.home.pricing.link", "Link text"),
        link("services", "The prices come from Services and prices."),
      ]),
      section("home.reviews", "Customer reviews", [
        text("copy.home.reviews.heading", "Heading"),
        area("copy.home.reviews.subheading", "Subheading ({rating} and {count} fill in)"),
        link("reviews", "Reviews are managed in Reviews and FAQs."),
      ]),
      section("home.faq", "Questions", [
        text("home.faqHeading", "Heading"),
        text("home.faqSubheading", "Subheading"),
        { type: "items", path: "faqs", label: "Questions", item: "Question", fields: [{ key: "question", label: "Question" }, { key: "answer", label: "Answer", kind: "textarea" }], blank: { question: "New question?", answer: "" } },
      ]),
      section("home.cta", "Call to action", [
        text("home.ctaHeading", "Heading"),
        area("home.ctaSubheading", "Subheading"),
        text("home.ctaButtonText", "Button"),
        text("copy.home.cta.whatsapp", "WhatsApp button"),
      ]),
      section("home.areas", "Areas we serve", [
        text("copy.home.areas.kicker", "Small heading"),
        text("copy.home.areas.heading", "Heading"),
        area("copy.home.areas.subheading", "Subheading"),
        text("copy.home.areas.towns", "Towns heading"),
        link("areas", "Town pages are managed in Areas."),
      ]),
      section("home.booking", "Booking form", [
        text("copy.home.booking.heading", "Heading"),
        text("copy.home.booking.subheading", "Subheading"),
      ]),
    ],
  },
  {
    path: "/about",
    label: "About",
    sections: [
      section("about.hero", "Heading", [
        text("copy.about.hero.kicker", "Small heading"),
        text("about.headline", "Headline"),
        text("about.headlineAccent", "Headline, coloured part"),
        area("about.subheading", "Subheading"),
      ], true),
      section("about.stats", "Key numbers", [
        { type: "items", path: "about.stats", label: "Numbers", item: "Number", fields: [{ key: "value", label: "Number" }, { key: "label", label: "Label" }], blank: { value: "100%", label: "New label" } },
      ]),
      section("about.story", "Our story", [
        text("copy.about.story.kicker", "Small heading"),
        text("about.storyHeading", "Heading"),
        { type: "strings", path: "about.storyBody", label: "Paragraphs", item: "Paragraph", long: true },
        text("copy.about.story.button", "Button"),
        image("copy.about.story.image", "Photo"),
        text("copy.about.story.badgeTitle", "Photo card title"),
        text("copy.about.story.badgeText", "Photo card text"),
      ]),
      section("about.values", "Values", [
        text("copy.about.values.kicker", "Small heading"),
        text("copy.about.values.heading", "Heading"),
        { type: "items", path: "about.values", label: "Values", item: "Value", fields: TITLE_AND_TEXT, blank: { title: "New value", description: "" } },
      ]),
      section("about.team", "Our team", [
        text("copy.about.team.kicker", "Small heading"),
        text("about.teamHeading", "Heading"),
        { type: "strings", path: "about.teamBody", label: "Paragraphs", item: "Paragraph", long: true },
        ...each(3, (n) => [text(`copy.about.team.badge.${n}`, `Badge ${n}`)]),
      ]),
      section("about.areas", "Services and areas", [
        text("copy.about.areas.heading", "Heading"),
        area("copy.about.areas.subheading", "Subheading"),
        text("copy.about.areas.services", "Services button"),
        text("copy.about.areas.reviews", "Reviews button"),
      ]),
      section("about.cta", "Call to action", [
        text("copy.about.cta.heading", "Heading"),
        area("copy.about.cta.subheading", "Subheading"),
        text("copy.about.cta.button", "Button"),
      ]),
    ],
  },
  {
    path: "/contact",
    label: "Contact",
    sections: [
      section("contact.hero", "Heading", [
        text("contactPages.contactKicker", "Small heading"),
        text("contactPages.contactHeading", "Headline"),
        area("contactPages.contactSubheading", "Subheading"),
      ], true),
      section("contact.intro", "Introduction", [
        { type: "strings", path: "contactPages.contactProse", label: "Paragraphs", item: "Paragraph", long: true },
      ]),
      section("contact.form", "Form and contact details", [
        text("copy.contact.form.heading", "Form heading"),
        area("copy.contact.form.subheading", "Form subheading"),
        text("copy.contact.details.heading", "Details heading"),
        text("copy.contact.details.officeLabel", "Text before the office note"),
        text("copy.contact.details.areas", "Areas heading"),
        text("copy.contact.whyus.heading", "Why choose us heading"),
        ...each(5, (n) => [text(`copy.contact.whyus.point.${n}`, `Reason ${n}`)]),
      ], true),
    ],
  },
  {
    path: "/get-quote",
    label: "Get a quote",
    sections: [
      section("quote.hero", "Heading", [
        text("copy.quote.hero.kicker", "Small heading"),
        text("contactPages.quoteHeading", "Headline"),
        area("contactPages.quoteIntro", "Subheading"),
      ], true),
      section("quote.intro", "Introduction", [
        { type: "strings", path: "contactPages.quoteProse", label: "Paragraphs", item: "Paragraph", long: true },
      ]),
      section("quote.form", "Form and sidebar", [
        text("copy.quote.sidebar.heading", "Sidebar heading"),
        text("copy.quote.sidebar.hours", "Hours heading"),
        text("copy.quote.guarantees.heading", "Guarantees heading"),
        ...each(4, (n) => [text(`copy.quote.guarantees.point.${n}`, `Guarantee ${n}`)]),
      ], true),
    ],
  },
  {
    path: "/services",
    label: "Services",
    sections: [
      section("services.hero", "Heading", [
        text("copy.services.hero.kicker", "Small heading"),
        text("copy.services.hero.heading", "Headline"),
        area("copy.services.hero.subheading", "Subheading"),
        text("copy.services.hero.primary", "Main button"),
        text("copy.services.hero.secondary", "Second button"),
      ], true),
      TRUST,
      section("services.intro", "Introduction", each(2, (n) => [area(`copy.services.intro.${n}`, `Paragraph ${n}`)])),
      section("services.grid", "Service list", [link("services", "Service cards, photos and prices are edited in Services and prices.")], true),
      BEFORE_AFTER,
      section("services.why", "Why choose us", [
        text("copy.services.why.heading", "Heading ({shortName} fills in)"),
        ...each(4, (n) => [text(`copy.services.why.title.${n}`, `Point ${n}`), area(`copy.services.why.text.${n}`, `Point ${n}, text`)]),
      ]),
      section("services.cta", "Call to action", [
        text("copy.services.cta.heading", "Heading"),
        area("copy.services.cta.subheading", "Subheading"),
        text("copy.services.cta.button", "Button"),
      ]),
      section("services.areas", "Service areas", [
        text("copy.services.areas.heading", "Heading"),
        area("copy.services.areas.subheading", "Subheading"),
      ]),
    ],
  },
  {
    path: "/pricing",
    label: "Pricing",
    sections: [
      section("pricing.hero", "Heading", [
        text("copy.pricing.hero.kicker", "Small heading"),
        text("copy.pricing.hero.heading", "Headline"),
        area("copy.pricing.hero.subheading", "Subheading"),
        text("copy.pricing.hero.button", "Button"),
      ], true),
      TRUST,
      section("pricing.grid", "Price list", [
        text("copy.pricing.grid.noteTitle", "Note title"),
        area("copy.pricing.grid.note", "Note"),
        link("services", "Prices are edited in Services and prices."),
      ], true),
      section("pricing.factors", "What affects the price", [
        text("copy.pricing.factors.heading", "Heading"),
        area("copy.pricing.factors.subheading", "Subheading"),
        ...each(5, (n) => [text(`copy.pricing.factors.title.${n}`, `Factor ${n}`), area(`copy.pricing.factors.text.${n}`, `Factor ${n}, text`)]),
      ]),
      section("pricing.faq", "Pricing questions", [
        text("copy.pricing.faq.heading", "Heading"),
        ...each(4, (n) => [text(`copy.pricing.faq.question.${n}`, `Question ${n}`), area(`copy.pricing.faq.answer.${n}`, `Answer ${n}`)]),
      ]),
      section("pricing.quote", "Quote form", [
        text("copy.pricing.quote.heading", "Heading"),
        text("copy.pricing.quote.subheading", "Subheading"),
      ]),
    ],
  },
  {
    path: "/reviews",
    label: "Reviews",
    sections: [
      section("reviews.hero", "Heading and rating", [
        text("copy.reviews.hero.kicker", "Small heading"),
        text("copy.reviews.hero.heading", "Headline"),
        area("copy.reviews.hero.subheading", "Subheading"),
        ...each(3, (n) => [text(`copy.reviews.hero.stat.${n}`, `Number ${n} label`)]),
        text("site.ratingValue", "Google rating"),
        text("site.ratingCount", "Google review count"),
        text("site.fiveStarCount", "Five-star review count"),
      ], true),
      section("reviews.intro", "Introduction", each(3, (n) => [area(`copy.reviews.intro.${n}`, `Paragraph ${n}`)])),
      section("reviews.list", "Review list", [
        text("copy.reviews.list.heading", "Heading"),
        area("copy.reviews.list.subheading", "Subheading"),
        text("copy.reviews.list.button", "Google button ({count} fills in)"),
        link("reviews", "Reviews are managed in Reviews and FAQs."),
      ]),
      section("reviews.request", "Leave a review", [
        text("copy.reviews.request.heading", "Heading"),
        area("copy.reviews.request.subheading", "Text"),
        text("copy.reviews.request.caption", "QR code caption"),
        text("copy.reviews.request.button", "Button"),
      ]),
      section("reviews.cta", "Call to action", [
        text("copy.reviews.cta.heading", "Heading"),
        area("copy.reviews.cta.subheading", "Subheading"),
        text("copy.reviews.cta.primary", "Main button"),
        text("copy.reviews.cta.secondary", "Second button"),
      ]),
      section("reviews.areas", "Areas", [text("copy.reviews.areas.heading", "Heading")]),
    ],
  },
  {
    path: "/blog",
    label: "Blog",
    sections: [
      section("blog.hero", "Heading", [
        text("copy.blog.hero.kicker", "Small heading"),
        text("copy.blog.hero.heading", "Headline"),
        area("copy.blog.hero.subheading", "Subheading"),
      ], true),
      section("blog.intro", "Introduction", [
        area("copy.blog.intro.1", "First paragraph"),
        area("copy.blog.intro.2", "Second paragraph"),
        area("copy.blog.intro.3", "Text before the link"),
        text("copy.blog.intro.link", "Link text"),
        text("copy.blog.intro.4", "Text before the phone number"),
      ]),
      section("blog.posts", "Articles", [link("blog", "Articles are written in Blog and media.")], true),
    ],
  },
];
