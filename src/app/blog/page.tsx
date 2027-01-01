"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CmsMedia } from "@/components/cms/CmsMedia";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_BLOG_POSTS, DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { formatShortDate } from "@/lib/cms-utils";
import type { BlogPost, SiteContent } from "@/types/cms";

export default function BlogPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: blogData } = useCmsJson<{ posts: BlogPost[] }>("/api/v1/cms/blog", {
    posts: DEFAULT_BLOG_POSTS,
  });

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(blogData.posts.map((p) => p.category)))],
    [blogData.posts]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogData.posts.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [blogData.posts, category, search]);

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Articles & News"
          title={contentData.site_content.blog_hero_title}
          subtitle={contentData.site_content.blog_hero_subtitle}
        />

        <div className="mx-auto max-w-[1120px] space-y-8 px-4 pb-16 sm:px-6">
          {/* Search & Category Filters */}
          {blogData.posts.length > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition ${
                      category === cat
                        ? "border-[var(--color-maroon)] bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                        : "border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] text-[var(--color-espresso)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles…"
                  aria-label="Search blog articles"
                  className="min-h-[42px] w-full rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/60 pr-4 pl-10 text-sm text-[var(--color-espresso)] placeholder:text-[var(--color-espresso-muted)]/60"
                />
              </div>
            </div>
          )}

          {visible.length === 0 ? (
            <p className="wv-card-flat p-8 text-center text-sm text-[var(--color-espresso-muted)]">
              {blogData.posts.length === 0
                ? "No articles published yet."
                : "No articles match your search."}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((post) => (
                <article
                  key={post.id}
                  className="wv-card flex flex-col justify-between overflow-hidden p-5"
                >
                  <div>
                    {(post.cover_image_url || post.video_url) && (
                      <CmsMedia
                        imageUrl={post.cover_image_url}
                        videoUrl={post.video_url}
                        alt={post.title}
                        className="mb-4"
                      />
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-[var(--color-ivory)] px-2.5 py-0.5 font-semibold text-[var(--color-teal)]">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--color-espresso-muted)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {post.reading_minutes} min read
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl leading-snug font-semibold text-[var(--color-maroon)]">
                      <Link href={`/blog/${post.slug}`} className="hover:underline underline-offset-4">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[var(--color-gold)]/30 pt-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-espresso-muted)]">
                      <span className="truncate font-medium text-[var(--color-espresso)]">
                        {post.author_name}
                      </span>
                      <span className="shrink-0">{formatShortDate(post.published_at)}</span>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-maroon)] hover:underline"
                    >
                      <span>Read article</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
