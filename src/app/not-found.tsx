import Link from "next/link";
import { ArrowLeft, Home, Phone } from "lucide-react";
import { SiteLink, SiteValue } from "@/components/Site";

export default function NotFound() {
  return (
    <section className="py-28 px-4 bg-gradient-to-br from-surface-blush via-white to-surface-teal/60">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <p className="text-7xl font-bold text-primary tracking-tight">404</p>
        <h1 className="text-3xl font-bold text-foreground">Page Not Found</h1>
        <p className="text-muted text-base leading-relaxed">
          Sorry, the page you are looking for doesn&apos;t exist or has been moved. Find
          professional cleaning services across London and the Home Counties below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Go Home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-foreground hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            View Services
          </Link>
          <SiteLink to="phone"
            
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-foreground hover:border-primary transition-colors"
          >
            <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
            <SiteValue field="phone" />
          </SiteLink>
        </div>
      </div>
    </section>
  );
}
