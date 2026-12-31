import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";

export const generateMetadata = () => pageMetadata("/terms");

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-20">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
        Terms &amp; Conditions
      </h1>
      <p className="text-muted-light text-sm mb-10">Last updated: November 2026</p>

      <div className="space-y-8 text-foreground/85 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">1. Introduction</h2>
          <p>
            These Terms and Conditions govern your use of the Properties Maid Clean website
            and the cleaning services we provide. By booking our services or using our
            website, you agree to these terms. Please read them carefully.
          </p>
          <p className="mt-2">
            Properties Maid Clean Ltd is registered in England and Wales. Registered office:
            124 City Road, London EC1V 2NX.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            2. Bookings and Quotes
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              All quotes are provided free of charge and are valid for 30 days from the date
              of issue.
            </li>
            <li>
              A booking is confirmed once you receive written confirmation from us.
            </li>
            <li>
              We reserve the right to adjust pricing if the scope of work differs materially
              from what was originally quoted.
            </li>
            <li>
              We require reasonable access to the property at the agreed time. If access is
              not possible, a cancellation fee may apply.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            3. Cancellations and Rescheduling
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              We require at least 24 hours&apos; notice to cancel or reschedule a booking
              without charge.
            </li>
            <li>
              Cancellations with less than 24 hours&apos; notice may incur a cancellation fee
              of up to 50% of the agreed service price.
            </li>
            <li>Same-day cancellations or no-shows may be charged in full.</li>
            <li>
              We reserve the right to cancel or reschedule a booking in exceptional
              circumstances (e.g. staff illness, severe weather). We will notify you as soon
              as possible and offer an alternative date.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">4. Our Services</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>We will carry out all services with reasonable care and skill.</li>
            <li>Our cleaners are fully insured and DBS checked.</li>
            <li>We are not responsible for pre-existing damage to property or items.</li>
            <li>
              Fragile, valuable, or irreplaceable items should be secured or removed before
              our visit.
            </li>
            <li>
              We reserve the right to refuse or discontinue a service if the property
              presents health or safety risks to our staff.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">5. Payment</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Payment is due upon completion of the service unless otherwise agreed in
              writing.
            </li>
            <li>We accept payment by bank transfer, card, or cash.</li>
            <li>
              Late payments may incur interest at 8% above the Bank of England base rate, in
              accordance with the Late Payment of Commercial Debts Act 1998.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">6. Liability</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Our liability for any damage caused by our staff is limited to the cost of
              repair or replacement of the damaged item, up to a maximum of £500 per
              incident, unless otherwise agreed.
            </li>
            <li>We are not liable for any indirect or consequential losses.</li>
            <li>
              Any claims for damage must be reported within 24 hours of the service being
              completed.
            </li>
            <li>
              We carry full public liability insurance. Details are available on request.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">
            7. Non-Solicitation
          </h2>
          <p>
            Clients agree not to directly employ or engage any cleaner introduced to them by
            Properties Maid Clean for a period of 12 months following the last service
            provided. A referral fee may apply if this clause is breached.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">8. Website Use</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              The content on our website is for general information purposes only and is
              subject to change without notice.
            </li>
            <li>
              We make no warranties about the accuracy or completeness of the information on
              this site.
            </li>
            <li>
              Unauthorised use of this website may give rise to a claim for damages.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">9. Governing Law</h2>
          <p>
            These Terms and Conditions are governed by the laws of England and Wales. Any
            disputes shall be subject to the exclusive jurisdiction of the courts of England
            and Wales.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">10. Contact Us</h2>
          <p>
            If you have any questions about these Terms and Conditions, please contact us:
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
        </section>
      </div>
    </article>
  );
}
