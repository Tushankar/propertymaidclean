"use client";

import {
  CheckCircle2,
  Clock,
  Shield,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import { Section, T } from "./cms/Editable";

export function TrustBadges({ compact = false }: { compact?: boolean }) {
  const items = [
    Shield,
    ShieldCheck,
    CheckCircle2,
    UserCheck,
    Star,
    Clock,
  ];

  return (
    <Section
      cms="global.trust"
      aria-label="Trust and guarantees"
      className="bg-surface-teal/65 border-y border-teal-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <ul
          data-stagger="pop"
          className={`grid grid-cols-2 sm:grid-cols-3 ${
            compact ? "lg:grid-cols-6 gap-4" : "lg:grid-cols-6 gap-5"
          }`}
        >
          {items.map((Icon, i) => (
            <li key={i} className="icon-wiggle flex items-center gap-2.5">
              <span className="wiggle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-teal shadow-xs border border-teal-light">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-semibold text-foreground leading-tight">
                  <T path={`copy.global.trust.${i + 1}.label`} />
                </p>
                <p className="text-[11px] text-muted leading-tight mt-0.5 truncate"><T path={`copy.global.trust.${i + 1}.sub`} /></p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
