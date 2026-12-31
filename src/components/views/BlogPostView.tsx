"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Info } from "lucide-react";
import { estimateReadingTime, formatPostDate, getRelatedPosts } from "@/data/blog";
import { publicHref } from "@/lib/content/href";
import { useCms } from "../CmsProvider";
import { MarkdownContent } from "../MarkdownContent";
import { ShareBar } from "../ShareBar";
import { useSite } from "../Site";
import { Unavailable } from "../Unavailable";

export function BlogPostView({ slug }: { slug: string }) {
  const { data, adminSession } = useCms();
  const site = useSite();
  const post = data.blogPosts.find((p) => p.slug === slug);
  // Drafts are for the signed-in owner. The one draft mirrored from the old site stays readable.
  const visible = post && (post.published || (post.isDraftNotice && !post.migratedFrom) || adminSession);
  if (!post || !visible) return <Unavailable />;

  const url = `${site.url}/blog/${post.slug}`;
  const related = getRelatedPosts(post, 3, data.blogPosts);
  const readMins = estimateReadingTime(post.content);

  return (
    <>
      <article className="bg-white">
        <header className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 border-b border-border pt-8 pb-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted">
                <li>
                  <Link href="/" className="hover:text-primary">
                    Home
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-muted-light" aria-hidden="true" />
                  <Link href="/blog" className="hover:text-primary">
                    Blog
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5 min-w-0">
                  <ChevronRight className="w-3.5 h-3.5 text-muted-light shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-foreground truncate">{post.title}</span>
                </li>
              </ol>
            </nav>

            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="rounded-full bg-primary-light px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                {post.category}
              </span>
              {post.isDraftNotice && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                  Draft / unpublished on live site (noindex)
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold text-foreground tracking-tight leading-tight mb-4">
              {post.title}
            </h1>
            <p className="text-base sm:text-xl text-muted leading-relaxed mb-6">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-light">
              <span className="font-semibold text-foreground">{post.author}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{readMins} min read</span>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl shadow-md border border-border mb-10">
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              priority
              unoptimized={post.featuredImage.startsWith("data:")}
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <MarkdownContent content={post.content} />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-border">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 border-t border-border pt-6">
            <ShareBar url={url} title={post.title} description={post.excerpt} />
          </div>

          <div className="mt-10 rounded-3xl bg-primary text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Need a trusted local cleaner?</h2>
              <p className="text-white/90 text-sm">
                Rated {site.rating.value}★ on Google ({site.rating.count} reviews). Fully
                insured, DBS-checked, Mon–Sun 8am–8pm.
              </p>
            </div>
            <Link
              href="/get-quote"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-primary hover:bg-surface-blush shrink-0"
            >
              Get a Free Quote
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to all articles
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-14 bg-surface border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={publicHref("blog", item.slug)}
                  className="group rounded-2xl border border-border bg-white overflow-hidden hover:border-primary/40 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-surface overflow-hidden">
                    <Image
                      src={item.featuredImage}
                      alt={item.title}
                      fill
                      unoptimized={item.featuredImage.startsWith("data:")}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-primary mb-2">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted line-clamp-2 mt-auto">
                      {item.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
