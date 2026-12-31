"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import {
  COMPANION_BLOG_ARTICLES,
  estimateReadingTime,
  formatPostDate,
  type BlogPost,
} from "@/data/blog";
import { SITE } from "@/data/site";
import { publicHref } from "@/lib/content/href";
import { useCms } from "./CmsProvider";

export function BlogExplorer({ posts: fallbackPosts }: { posts: BlogPost[] }) {
  const { data } = useCms();
  const rawPosts = data.blogPosts.length > 0 ? data.blogPosts : fallbackPosts;
  // Hide unpublished GrandRanker migration stubs from public /blog until reviewed & published
  const posts = useMemo(
    () => rawPosts.filter((p) => p.published || (p.isDraftNotice && !p.migratedFrom)),
    [rawPosts]
  );
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(posts.map((p) => p.category))).sort()];
  }, [posts]);

  const tags = useMemo(() => {
    const all = new Set<string>();
    for (const p of posts) p.tags.forEach((t) => all.add(t));
    return Array.from(all).sort().slice(0, 10);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "All" && post.category !== selectedCategory) return false;
      if (selectedTag && !post.tags.includes(selectedTag)) return false;
      if (q) {
        return (
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [posts, query, selectedCategory, selectedTag]);

  return (
    <div className="space-y-12">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="relative max-w-md w-full">
          <Search
            className="w-4 h-4 text-muted-light absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="blog-search" className="sr-only">
            Search articles
          </label>
          <input
            id="blog-search"
            type="search"
            placeholder="Search cleaning guides…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-border bg-white pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-white"
                  : "border border-border bg-white text-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-2 -mt-6">
        <span className="text-xs font-medium text-muted-light">Tags:</span>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              selectedTag === tag
                ? "bg-teal text-white"
                : "bg-surface text-muted hover:bg-teal-light hover:text-teal"
            }`}
          >
            #{tag}
          </button>
        ))}
        {(selectedCategory !== "All" || selectedTag || query) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedTag(null);
              setQuery("");
            }}
            className="text-xs font-semibold text-primary underline ml-2"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Main site blog posts */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="font-semibold text-foreground mb-1">No matching articles found</p>
          <p className="text-sm text-muted">Try clearing your search or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={publicHref("blog", post.slug)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-xs hover:border-primary/40 hover:shadow-md transition-all"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  unoptimized={post.featuredImage.startsWith("data:")}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex-1 flex flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-block rounded-full bg-surface-blush px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                    {post.category}
                  </span>
                  {post.isDraftNotice && (
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Draft on live site
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-muted leading-relaxed mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-muted-light">
                  <span>
                    <time dateTime={post.publishedAt}>
                      {formatPostDate(post.publishedAt)}
                    </time>{" "}
                    · {estimateReadingTime(post.content)} min read
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Read
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Directory of the companion subdomain articles */}
      <section className="rounded-3xl border border-border bg-surface p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal mb-1">
              Companion Blog Subdomain
            </p>
            <h2 className="text-2xl font-bold text-foreground">
              More Cleaning Guides ({COMPANION_BLOG_ARTICLES.length} articles)
            </h2>
            <p className="text-sm text-muted mt-1 max-w-2xl">
              These additional articles are hosted on the separate companion subdomain{" "}
              <a
                href={SITE.blogSubdomainUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                blog.propertiesmaidclean.co.uk
              </a>
              . Links below open the live companion guides directly so nothing is lost.
            </p>
          </div>
          <a
            href={SITE.blogSubdomainUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary shrink-0"
          >
            Open companion blog
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COMPANION_BLOG_ARTICLES.map((item) => (
            <li key={item.slug}>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary transition-colors h-full"
              >
                <span>{item.title}</span>
                <ExternalLink
                  className="w-3.5 h-3.5 text-muted-light shrink-0 mt-1 group-hover:text-primary"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
