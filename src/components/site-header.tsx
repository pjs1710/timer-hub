import Link from "next/link";
import { AtSign, Search } from "lucide-react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const iconButton =
  "inline-flex size-touch shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted hover:text-foreground";

const navLink =
  "inline-flex h-touch min-w-touch shrink-0 items-center justify-center whitespace-nowrap rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted hover:text-foreground sm:px-3";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-header items-center gap-1">
        <Link href="/" aria-label="timer-hub 홈" className="mr-auto shrink-0 whitespace-nowrap rounded-md py-2 pr-2">
          <Logo />
        </Link>

        <nav aria-label="주요 메뉴" className="flex items-center">
          <a href="#projects" className={navLink}>
            앱
          </a>
          <a href="#contact" className={navLink}>
            문의
          </a>
        </nav>

        {/* ⌘K 커맨드 팔레트는 Phase 3에서 연결 */}
        <button
          type="button"
          aria-disabled="true"
          aria-label="프로젝트 검색 (준비 중)"
          title="검색 (준비 중)"
          className={cn(iconButton, "cursor-not-allowed opacity-60")}
        >
          <Search className="size-5" aria-hidden />
        </button>

        <a
          href={siteConfig.instagram.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`인스타그램 @${siteConfig.instagram.handle} (새 창)`}
          className={cn(iconButton, "hidden sm:inline-flex")}
        >
          <AtSign className="size-5" aria-hidden />
        </a>

        <ThemeToggle />
      </div>
    </header>
  );
}
