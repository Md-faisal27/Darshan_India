"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VISIT_DAY_KEY = "darshan_visit_day";

export function VisitTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const today = new Date().toISOString().slice(0, 10);
    let isNewToday = false;
    try {
      if (window.localStorage.getItem(VISIT_DAY_KEY) !== today) {
        window.localStorage.setItem(VISIT_DAY_KEY, today);
        isNewToday = true;
      }
    } catch {
      // Ignore storage errors (private browsing, etc.)
    }

    fetch("/api/v1/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, is_new_today: isNewToday }),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
