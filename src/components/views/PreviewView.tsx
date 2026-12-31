"use client";

import type { ContentKind } from "@/lib/content/href";
import { AreaPageTemplate } from "../AreaPageTemplate";
import { useCms } from "../CmsProvider";
import { Unavailable } from "../Unavailable";
import { BlogPostView } from "./BlogPostView";
import { ServiceDetailView } from "./ServiceDetailView";

export function PreviewView({ kind, slug }: { kind: ContentKind; slug: string }) {
  const { data } = useCms();
  if (kind === "services") return <ServiceDetailView slug={slug} />;
  if (kind === "blog") return <BlogPostView slug={slug} />;

  const county = data.counties.find((c) => c.slug === slug);
  if (county) return <AreaPageTemplate type="county" county={county} />;
  const town = data.towns.find((t) => t.slug === slug);
  if (town) return <AreaPageTemplate type="town" town={town} />;
  return <Unavailable />;
}
