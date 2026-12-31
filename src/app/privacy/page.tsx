import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";

export const generateMetadata = () => pageMetadata("/privacy");

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-20">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
        Privacy Policy
      </h1>
      <p className="text-muted-light text-sm mb-10">Last updated: November 2026</p>

      <div className="space-y-8 text-foreground/85 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">1. Who We Are</h2>
          <p>
            Properties Maid Clean Ltd (“we”, “us”, “our”) is a professional cleaning company
            based at 124 City Road, London EC1V 2NX. We provide domestic and commercial
            cleaning services across London and the Home Counties.
          </p>
          <p className="mt-2">
            If you have any questions about this policy, please contact us at{" "}
            <SiteLink to="email"  className="text-primary hover:underline">
              <SiteValue field="email" />
            </SiteLink>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            2. What Information We Collect
          </h2>
          <p>
            We may collect the following personal information when you use our website or
            services:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              Name, email address, and phone number (when you submit an enquiry or booking
              form)
            </li>
            <li>Property address (when booking a cleaning service)</li>
            <li>Communication records (emails, messages, and call logs)</li>
            <li>
              Website usage data (pages visited, browser type, IP address) via analytics
              tools
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            3. How We Use Your Information
          </h2>
          <p>We use your personal information to:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Respond to your enquiries and process bookings</li>
            <li>Provide and manage our cleaning services</li>
            <li>Send service confirmations, reminders, and follow-ups</li>
            <li>Improve our website and customer experience</li>
            <li>Comply with legal obligations</li>
          </ul>
          <p className="mt-2">We will never sell your personal data to third parties.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            4. Legal Basis for Processing
          </h2>
          <p>We process your personal data under the following legal bases:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              <strong>Contract:</strong> to fulfil a booking or service agreement with you
            </li>
            <li>
              <strong>Legitimate interests:</strong> to respond to enquiries and improve our
              services
            </li>
            <li>
              <strong>Legal obligation:</strong> where required by law
            </li>
            <li>
              <strong>Consent:</strong> where you have explicitly opted in (e.g. marketing
              communications)
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            5. How We Share Your Information
          </h2>
          <p>We may share your information with:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              Our booking and scheduling software provider (Jobber) to manage appointments
            </li>
            <li>Payment processors, where applicable</li>
            <li>Regulatory authorities if required by law</li>
          </ul>
          <p className="mt-2">
            All third-party providers are required to handle your data securely and in
            accordance with GDPR.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">6. Data Retention</h2>
          <p>
            We retain your personal data only for as long as necessary to fulfil the
            purposes outlined in this policy, or as required by law. Booking records are
            typically retained for up to 6 years for accounting and legal purposes.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">7. Your Rights</h2>
          <p>Under UK GDPR, you have the right to:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data (“right to be forgotten”)</li>
            <li>Object to or restrict how we process your data</li>
            <li>Request portability of your data</li>
            <li>Withdraw consent at any time (where consent is the legal basis)</li>
          </ul>
          <p className="mt-2">
            To exercise any of these rights, please email us at{" "}
            <SiteLink to="email"  className="text-primary hover:underline">
              <SiteValue field="email" />
            </SiteLink>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">8. Cookies</h2>
          <p>
            We use your browser&apos;s local storage to remember your cookie choice and to
            keep details of requests you prepare on this device. This is needed for the site
            to work. Analytics cookies are optional and stay off unless you allow them. You
            can change your choice at any time using &ldquo;Cookie settings&rdquo; at the
            bottom of any page.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">9. Security</h2>
          <p>
            We take appropriate technical and organisational measures to protect your
            personal data against unauthorised access, loss, or disclosure. However, no
            internet transmission is completely secure, and we cannot guarantee absolute
            security.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            10. Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes will be posted
            on this page with an updated date. We encourage you to review this policy
            periodically.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">11. Contact Us</h2>
          <p>
            If you have any questions or concerns about this Privacy Policy, please contact
            us:
          </p>
          <address className="not-italic mt-2 space-y-1">
            <p>
              <strong><SiteValue field="name" /></strong>
            </p>
            <p>124 City Road, London EC1V 2NX</p>
            <p>
              Email:{" "}
              <SiteLink to="email"  className="text-primary hover:underline">
                <SiteValue field="email" />
              </SiteLink>
            </p>
            <p>
              Phone:{" "}
              <SiteLink to="phone"  className="text-primary hover:underline">
                <SiteValue field="phone" />
              </SiteLink>
            </p>
          </address>
          <p className="mt-4">
            You also have the right to lodge a complaint with the{" "}
            <a
              href="https://ico.org.uk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Information Commissioner&apos;s Office (ICO)
            </a>{" "}
            if you believe your data has been mishandled.
          </p>
        </section>
      </div>
    </article>
  );
}
