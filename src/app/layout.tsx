import type { Metadata, Viewport } from "next";
import { Oswald, Vazirmatn } from "next/font/google";
import { TimelineFilters } from "@/components/timeline-filters";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchProvider } from "@/components/watch-provider";
import { siteDescription, siteName, siteUrl } from "@/lib/site";
import "./globals.css";
import "./timeline.css";
import "./pages.css";
import "./stones.css";
import "./watch.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  // Without the metric-adjusted fallback family, every glyph Oswald lacks
  // (Persian digits, for one) falls through to Vazirmatn instead of Arial.
  adjustFontFallback: false,
});

const defaultTitle = "MCU Timeline | گاه‌شمار کامل فیلم‌ها و سریال‌های مارول";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "دنیای سینمایی مارول",
    "MCU",
    "مارول",
    "تایم‌لاین مارول",
    "فیلم‌های مارول",
    "سریال‌های مارول",
    "Marvel Cinematic Universe",
    "MCU timeline",
  ],
  authors: [{ name: "Arvin Rokni", url: "https://github.com/ArvinRokni" }],
  creator: "Arvin Rokni",
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "/",
    siteName,
    title: defaultTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#06060b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${oswald.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">
          پرش به محتوای اصلی
        </a>
        <div className="cosmos" aria-hidden="true">
          <div className="cosmos__glow cosmos__glow--red" />
          <div className="cosmos__glow cosmos__glow--violet" />
          <div className="cosmos__glow cosmos__glow--teal" />
        </div>
        <WatchProvider>
          <TimelineFilters>
            <SiteHeader />
            <main id="main-content" className="site-main">
              {children}
            </main>
          </TimelineFilters>
          <SiteFooter />
        </WatchProvider>
      </body>
    </html>
  );
}
