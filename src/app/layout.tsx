import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { SeasonalParticles } from "@/components/seasonal-particles";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/toaster";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/config/site";
import { DEFAULT_RESOLVED_THEME, themeInitScript } from "@/lib/theme";

import "./globals.css";

// Pretendard Variable (OFL-1.1) — node_modules에서 읽어 정적 자산으로 함께 서빙
const pretendard = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#191d20" },
    { media: "(prefers-color-scheme: light)", color: "#f7f8f9" },
  ],
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      data-theme={DEFAULT_RESOLVED_THEME}
      className={`${pretendard.variable} antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* 첫 페인트 전에 테마 적용 → 깜빡임 방지 */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body id="top" className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          본문으로 건너뛰기
        </a>
        <SeasonalParticles />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        {modal}
        <Toaster />
      </body>
    </html>
  );
}
