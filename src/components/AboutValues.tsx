"use client";

import { Clock, Heart, ShieldCheck, Star, UserCheck } from "lucide-react";
import { useCms } from "./CmsProvider";
import { T } from "./cms/Editable";

/** By id, so the icon stays put while a title is retyped. */
const VALUE_ICONS = { v1: Clock, v2: ShieldCheck, v3: Heart, v4: UserCheck } as const;

export function LiveAboutValues() {
  const { data } = useCms();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.about.values.map((item) => {
        const Icon = VALUE_ICONS[item.id as keyof typeof VALUE_ICONS] ?? Star;
        return (
          <div
            key={item.id}
            className="rounded-2xl border border-border bg-white p-7 hover:border-primary/40 hover:shadow-sm transition-all"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary mb-4">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="font-bold text-foreground mb-2"><T path={`about.values.${item.id}.title`} /></h3>
            <p className="text-sm text-muted leading-relaxed"><T path={`about.values.${item.id}.description`} /></p>
          </div>
        );
      })}
    </div>
  );
}
