/** Public URL for a piece of content. */
export type ContentKind = "services" | "blog" | "area";

export function publicHref(kind: ContentKind, slug: string): string {
  return kind === "area" ? `/cleaning-${slug}` : `/${kind}/${slug}`;
}
