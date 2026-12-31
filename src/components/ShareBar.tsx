"use client";

import { Link2 } from "lucide-react";
import { SITE } from "@/data/site";
import { toast } from "@/lib/toast";
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from "./BrandIcons";

export function ShareBar({
  url,
  title,
  description = "Professional cleaning services across London and the Home Counties.",
  label = "Share this page:",
}: {
  url: string;
  title: string;
  description?: string;
  label?: string;
}) {

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedDesc = encodeURIComponent(description);

  const links = [
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      short: "Facebook",
      icon: <FacebookIcon className="h-4 w-4 text-[#1877f2]" />,
    },
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      short: "WhatsApp",
      icon: <WhatsAppIcon className="h-4 w-4 text-whatsapp" />,
    },
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}&summary=${encodedDesc}`,
      short: "LinkedIn",
      icon: <LinkedInIcon className="h-4 w-4 text-[#0a66c2]" />,
    },
    {
      label: "Follow us on Instagram",
      href: SITE.social.instagram,
      short: "Instagram",
      icon: <InstagramIcon className="h-4 w-4 text-[#e1306c]" />,
    },
  ];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied.");
    } catch {
      toast.error("Could not copy the link.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 py-3">
      <span className="text-sm font-medium text-muted mr-1">{label}</span>
      {links.map((item) => (
        <a
          key={item.short}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
        >
          {item.icon}
          {item.short}
        </a>
      ))}
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
      >
        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
        Copy link
      </button>
    </div>
  );
}
