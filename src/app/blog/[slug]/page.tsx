"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CmsMedia } from "@/components/cms/CmsMedia";
import { HeritageDivider } from "@/components/HeritageMotifs";
import { formatShortDate } from "@/lib/cms-utils";
import type { BlogPost } from "@/types/cms";

export default function BlogDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");
  const [post, setPost] = useState<BlogPost | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "not_found">("loading");

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/v1/cms/blog/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((d: { post?: BlogPost } | null) => {
        if (!active) return;
        if (d?.post) {
          setPost(d.post);
          setState("ok");
        } else {
          setState("not_found");
        }
      })
      .catch(() => {
        if (active) setState("not_found");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/blog"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--color-espresso-muted)] hover:text-[var(--color-maroon)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog &amp; Insights
        </Link>

        {state === "loading" && (
          <div className="mt-6 space-y-4">
            <div className="h-10 w-3/4 animate-pulse rounded-xl bg-[var(--color-sandstone)]" />
            <div className="h-48 animate-pulse rounded-2xl bg-[var(--color-sandstone)]" />
          </div>
        )}

        {state === "not_found" && (
          <div className="wv-card mt-6 p-8 text-center">
            <h1 className="text-3xl font-semibold">Article not found</h1>
            <p className="mt-2 text-sm text-[var(--color-espresso-muted)]">
              This article may have been unpublished or moved.
            </p>
            <Link href="/blog" className="wv-btn-accent mt-6 inline-flex items-center px-5 text-sm">
              Browse all articles
            </Link>
          </div>
        )}

        {state === "ok" && post && (
          <article className="mt-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-espresso-muted)]">
              <span className="rounded-full bg-[var(--color-sandstone)] px-3 py-1 font-semibold text-[var(--color-teal)]">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatShortDate(post.published_at)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.reading_minutes} min read
              </span>
            </div>

            <h1 className="mt-4 text-3xl leading-[1.15] font-semibold text-[var(--color-maroon)] sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--color-espresso-muted)] sm:text-lg">
              {post.excerpt}
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className="font-semibold text-[var(--color-espresso)]">{post.author_name}</span>
              {post.author_role && (
                <span className="text-[var(--color-espresso-muted)]">· {post.author_role}</span>
              )}
            </div>

            <HeritageDivider className="my-6 max-w-xs" />

            {(post.cover_image_url || post.video_url) && (
              <CmsMedia
                imageUrl={post.cover_image_url}
                videoUrl={post.video_url}
                alt={post.title}
                className="mb-8"
              />
            )}

            <div className="space-y-4 text-base leading-[1.8] whitespace-pre-line text-[var(--color-espresso)]">
              {post.body}
            </div>

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--color-gold)]/35 pt-5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--color-gold)]/45 bg-[var(--color-sandstone)] px-3 py-1 text-xs text-[var(--color-espresso)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        )}
      </main>
      <Footer showAdmin />
    </div>
  );
}
