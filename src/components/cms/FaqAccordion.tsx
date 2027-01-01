"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqAccordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <p className="wv-card-flat p-6 text-center text-sm text-[var(--color-espresso-muted)]">
        No FAQs match your current filter.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="wv-card-flat overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-[var(--color-espresso)] sm:min-h-[56px] sm:gap-4 sm:px-5 sm:py-4 sm:text-base"
            >
              <span className="min-w-0 break-words">{item.question}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--color-gold)] transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="border-t border-[var(--color-gold)]/35 px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line text-[var(--color-espresso-muted)] sm:px-5 sm:py-4">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
