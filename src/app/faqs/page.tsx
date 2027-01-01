"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/cms/FaqAccordion";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_FAQS, DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import type { FaqItem, SiteContent } from "@/types/cms";

export default function FaqsPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: faqData } = useCmsJson<{ faqs: FaqItem[] }>("/api/v1/cms/faqs", {
    faqs: DEFAULT_FAQS,
  });

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(faqData.faqs.map((f) => f.category)))],
    [faqData.faqs]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqData.faqs.filter((f) => {
      if (category !== "All" && f.category !== category) return false;
      if (!q) return true;
      return f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    });
  }, [faqData.faqs, category, search]);

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Answers"
          title={contentData.site_content.faqs_hero_title}
          subtitle={contentData.site_content.faqs_hero_subtitle}
        />

        <div className="mx-auto max-w-3xl space-y-6 px-4 pb-16 sm:px-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions…"
              aria-label="Search frequently asked questions"
              className="min-h-[46px] w-full rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/60 pr-4 pl-11 text-sm"
            />
          </div>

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

          <FaqAccordion items={visible} />
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
