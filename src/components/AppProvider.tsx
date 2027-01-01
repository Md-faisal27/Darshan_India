"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { PassRecord, UILanguage, UserPreferences, UserRole } from "@/types/domain";
import { t as translateKey } from "@/lib/i18n";

const AUTH_SYNC_KEY = "darshan_auth_sync";

export interface SessionUser {
  id: string;
  email: string | null;
  phone: string | null;
  display_name: string;
  role: UserRole;
  auth_provider: "guest" | "google" | "email" | "phone";
  guest_questions_used: number;
  daily_questions_used: number;
  preferences: UserPreferences;
}

export interface PassStatusInfo {
  has_active_pass: boolean;
  active_pass: PassRecord | null;
  remaining_label: string | null;
  unused_count: number;
  free_questions_remaining: number;
  daily_questions_remaining: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: "info" | "success" | "error";
}

interface AppContextValue {
  user: SessionUser | null;
  passStatus: PassStatusInfo;
  modes: { llm: string; payments: string; google_oauth?: boolean };
  loadingSession: boolean;
  signingOut: boolean;
  theme: "dark" | "light";
  lang: UILanguage;
  speechRate: number;
  quietMode: boolean;
  handsFree: boolean;
  paywallOpen: boolean;
  paywallReason: string;
  toasts: ToastMessage[];
  tr: (key: string) => string;
  refreshSession: () => Promise<void>;
  applySession: (user: SessionUser, passStatus?: PassStatusInfo) => void;
  waitForPendingLogout: () => Promise<void>;
  clearSession: (options?: { suppressAuthRedirect?: boolean }) => void;
  signOut: () => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences> & { dpdp_consent?: boolean }) => Promise<void>;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  showToast: (message: string, tone?: "info" | "success" | "error") => void;
  dismissToast: (id: string) => void;
  openPaywall: (reason?: string) => void;
  closePaywall: () => void;
  isOffline: boolean;
}

const DEFAULT_PASS_STATUS: PassStatusInfo = {
  has_active_pass: false,
  active_pass: null,
  remaining_label: null,
  unused_count: 0,
  free_questions_remaining: 3,
  daily_questions_remaining: 0,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [passStatus, setPassStatus] = useState<PassStatusInfo>(DEFAULT_PASS_STATUS);
  const [modes, setModes] = useState<{ llm: string; payments: string; google_oauth?: boolean }>({
    llm: "demo-grounded",
    payments: "demo-verified-webhook",
    google_oauth: false,
  });
  const [loadingSession, setLoadingSession] = useState(true);
  const [signingOutState, setSigningOut] = useState(false);
  const signingOut =
    signingOutState &&
    Boolean(pathname && (pathname.startsWith("/app") || pathname.startsWith("/admin")));
  const lastRefreshRef = useRef(0);
  const logoutInFlightRef = useRef<Promise<void> | null>(null);
  const [theme] = useState<"dark" | "light">("light");
  const [lang, setLang] = useState<UILanguage>("en");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const isOffline = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => undefined;
      window.addEventListener("online", onStoreChange);
      window.addEventListener("offline", onStoreChange);
      return () => {
        window.removeEventListener("online", onStoreChange);
        window.removeEventListener("offline", onStoreChange);
      };
    },
    () => (typeof navigator !== "undefined" ? !navigator.onLine : false),
    () => false
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: "info" | "success" | "error" = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const refreshSession = useCallback(async () => {
    if (logoutInFlightRef.current) {
      await logoutInFlightRef.current;
    }
    lastRefreshRef.current = Date.now();
    try {
      const res = await fetch("/api/v1/auth/session", { cache: "no-store" });
      if (res.status === 401) {
        setUser(null);
        setPassStatus(DEFAULT_PASS_STATUS);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        user: SessionUser | null;
        pass_status: PassStatusInfo;
        modes: { llm: string; payments: string; google_oauth?: boolean };
      };
      setUser(data.user);
      setPassStatus(data.pass_status);
      setModes(data.modes);
      if (data.user) {
        setLang(data.user.preferences.ui_language || "en");
      }
    } catch {
      // ignore offline boot
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void refreshSession();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [refreshSession]);

  // Keep landing page and other tabs in sync when session changes (sign out / bfcache / tab focus)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const maybeRefresh = () => {
      if (Date.now() - lastRefreshRef.current > 30_000) {
        void refreshSession();
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_SYNC_KEY) {
        void refreshSession();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") maybeRefresh();
    };
    window.addEventListener("focus", maybeRefresh);
    window.addEventListener("pageshow", maybeRefresh);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", maybeRefresh);
      window.removeEventListener("pageshow", maybeRefresh);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshSession]);

  // Light theme only
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.lang = lang;
  }, [lang]);

  // Register PWA service worker & online/offline toast notifications
  useEffect(() => {
    if (typeof window === "undefined") return;
    const goOnline = () => showToast("Back online", "success");
    const goOffline = () =>
      showToast("You're offline — downloaded city packs stay available.", "info");
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      } else {
        // Avoid SW precache hammering the Next.js dev server compiler
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => regs.forEach((r) => void r.unregister()))
          .catch(() => undefined);
      }
    }
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [showToast]);

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences> & { dpdp_consent?: boolean }) => {
      if (patch.ui_language) setLang(patch.ui_language);
      try {
        const res = await fetch("/api/v1/me/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const data = (await res.json()) as { user: SessionUser };
          setUser(data.user);
        }
      } catch {
        showToast("Could not save preference offline.", "error");
      }
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    // Light theme only
  }, []);

  const toggleLanguage = useCallback(() => {
    const next: UILanguage = lang === "en" ? "hi" : "en";
    void updatePreferences({ ui_language: next });
  }, [lang, updatePreferences]);

  const openPaywall = useCallback((reason?: string) => {
    setPaywallReason(
      reason || "You've reached the free guest limit. Unlock unlimited voice stories, Q&A, translation, and menu scans."
    );
    setPaywallOpen(true);
  }, []);

  const closePaywall = useCallback(() => setPaywallOpen(false), []);

  const broadcastAuthSync = useCallback(() => {
    try {
      window.localStorage.setItem(AUTH_SYNC_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  }, []);

  const applySession = useCallback(
    (nextUser: SessionUser, nextPassStatus?: PassStatusInfo) => {
      lastRefreshRef.current = Date.now();
      setSigningOut(false);
      setUser(nextUser);
      if (nextPassStatus) {
        setPassStatus(nextPassStatus);
      }
      setLang(nextUser.preferences?.ui_language || "en");
      setLoadingSession(false);
      broadcastAuthSync();
    },
    [broadcastAuthSync]
  );

  const waitForPendingLogout = useCallback(async () => {
    if (logoutInFlightRef.current) {
      await logoutInFlightRef.current;
    }
  }, []);

  const clearSession = useCallback(
    (options?: { suppressAuthRedirect?: boolean }) => {
      lastRefreshRef.current = Date.now();
      if (options?.suppressAuthRedirect) {
        setSigningOut(true);
      }
      setUser(null);
      setPassStatus(DEFAULT_PASS_STATUS);
      setPaywallOpen(false);
      broadcastAuthSync();
    },
    [broadcastAuthSync]
  );

  const signOut = useCallback(async () => {
    // Update UI and route immediately while revoking the session in the background
    lastRefreshRef.current = Date.now();
    setSigningOut(true);
    setUser(null);
    setPassStatus(DEFAULT_PASS_STATUS);
    setPaywallOpen(false);
    broadcastAuthSync();
    showToast(lang === "hi" ? "लॉग आउट हो गए।" : "Signed out.", "info");

    const reqPromise = fetch("/api/v1/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true,
    })
      .then(() => undefined)
      .catch(() => undefined)
      .finally(() => {
        if (logoutInFlightRef.current === reqPromise) {
          logoutInFlightRef.current = null;
        }
      });
    logoutInFlightRef.current = reqPromise;

    router.replace("/");
    window.setTimeout(() => setSigningOut(false), 600);
  }, [broadcastAuthSync, lang, router, showToast]);

  const tr = useCallback((key: string) => translateKey(lang, key), [lang]);

  return (
    <AppContext.Provider
      value={{
        user,
        passStatus,
        modes,
        loadingSession,
        signingOut,
        theme,
        lang,
        speechRate: user?.preferences.speech_rate ?? 1,
        quietMode: user?.preferences.quiet_mode ?? false,
        handsFree: user?.preferences.hands_free ?? false,
        paywallOpen,
        paywallReason,
        toasts,
        tr,
        refreshSession,
        applySession,
        waitForPendingLogout,
        clearSession,
        signOut,
        updatePreferences,
        toggleTheme,
        toggleLanguage,
        showToast,
        dismissToast,
        openPaywall,
        closePaywall,
        isOffline,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
