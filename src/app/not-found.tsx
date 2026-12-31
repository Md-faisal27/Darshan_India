import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content" className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="wv-card w-full p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-ivory)] text-[var(--color-maroon)]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-espresso-muted)]">
            Error 404
          </p>
          <h1 className="mt-2 text-4xl font-semibold text-[var(--color-maroon)]">
            Page not found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
            The path you followed does not lead to a heritage stop. Return to Darshan to explore Varanasi, Agra, and Jaipur.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="wv-btn-accent inline-flex items-center px-6 text-sm">
              Return home
            </Link>
            <Link href="/cities" className="wv-btn-secondary inline-flex items-center px-6 text-sm">
              Explore cities
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
