/** Rules shared by the admin forms now and the API later. */
import { z } from "zod";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const blogPostSchema = z
  .object({
    title: z.string().trim().min(3, "Please add a title."),
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Please add a URL slug (letters, numbers and dashes)."),
    category: z.string().trim().min(2, "Please add a category."),
    featuredImage: z.string().min(1, "Please choose a featured image."),
    excerpt: z.string(),
    content: z.string(),
    published: z.boolean(),
  })
  .superRefine((post, ctx) => {
    if (!post.published) return;
    if (post.excerpt.trim().length < 20) {
      ctx.addIssue({ code: "custom", path: ["excerpt"], message: "Add an excerpt of at least 20 characters before publishing." });
    }
    if (post.content.trim().length < 100) {
      ctx.addIssue({ code: "custom", path: ["content"], message: "The article is too short to publish." });
    }
  });

export const cleanerSchema = z.object({
  name: z.string().trim().min(2, "Please enter a name or label."),
  areas: z.array(z.string()).min(1, "Choose at least one area."),
  services: z.array(z.string()).min(1, "Choose at least one service."),
  rating: z.number().min(1, "Rating must be 1 to 5.").max(5, "Rating must be 1 to 5.").nullable(),
  reviewCount: z.number().int("Review count must be a whole number.").min(0).nullable(),
});

/** First problem found, or null when the value is acceptable. */
export function firstError(schema: z.ZodTypeAny, value: unknown): string | null {
  const result = schema.safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? "Please check the form.");
}
