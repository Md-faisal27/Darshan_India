import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Inter, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { GlobalOverlays } from "@/components/GlobalOverlays";
import { VisitTracker } from "@/components/VisitTracker";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-brand",
  display: "swap",
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Darshan — Voice-First In-Destination Concierge",
  description:
    "Hands-free audio guide, live 6-language translator, and camera menu reader for Varanasi, Agra, and Jaipur.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Darshan",
  },
  icons: {
    icon: "/icons/darshan-logo.jpg",
    apple: "/icons/darshan-logo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${cinzel.variable} ${notoDevanagari.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AppProvider>
          <VisitTracker />
          {children}
          <GlobalOverlays />
        </AppProvider>
      </body>
    </html>
  );
}
