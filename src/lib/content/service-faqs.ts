import type { ServiceItem } from "@/data/services";

export function serviceFaqs(service: ServiceItem) {
  return [
    {
      question: `How much does ${service.title.toLowerCase()} cost?`,
      answer: service.isCustomQuoteOnly
        ? `Properties Maid Clean quotes ${service.title.toLowerCase()} on a custom basis depending on property size, condition, and scope of work. Request a free, no-obligation quote and we will confirm your exact price before any work begins.`
        : `Published rates for ${service.title.toLowerCase()} start from ${service.priceFrom} ${service.priceUnit}. Final pricing depends on property size, condition, location, and optional extras — confirmed upfront with a free, no-obligation quote.`,
    },
    {
      question: `Are your cleaners DBS checked and insured?`,
      answer:
        "Yes. Every member of our team is fully vetted, DBS checked, and covered by public liability insurance for complete peace of mind.",
    },
    {
      question: `Which areas do you cover for ${service.title.toLowerCase()}?`,
      answer:
        "We cover London, Essex, Hertfordshire, Bedfordshire, Buckinghamshire, Berkshire, Cambridgeshire, Northamptonshire, and Oxfordshire, Monday to Sunday from 8am to 8pm.",
    },
    {
      question: "What if I am not happy with the clean?",
      answer:
        "Every job comes with our satisfaction guarantee: if you are not happy, we will return and re-clean at no extra charge.",
    },
  ];
}
