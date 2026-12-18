import { ArrowUp, AtSign } from "lucide-react";

import { Logo } from "@/components/logo";
import { ParticlesToggle } from "@/components/particles-toggle";
import { siteConfig } from "@/config/site";

/** Cache Components: 현재 시각은 캐시 함수 안에서 읽는다 (빌드·재검증 시점 기준). */
async function getCopyrightYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

const footerLink =
  "inline-flex h-touch items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors duration-fast ease-standard hover:text-foreground";

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="mt-section border-t border-border">
      <div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Logo className="text-sm" />
          <p className="text-sm text-muted-foreground">
            © <span className="tabular-nums">{year}</span> {siteConfig.name}
          </p>
        </div>
        <div className="-mx-2 flex flex-wrap items-center gap-x-1">
          <ParticlesToggle className={footerLink} />
          <a
            href={siteConfig.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className={footerLink}
          >
            <AtSign className="size-4" aria-hidden />
            인스타그램
          </a>
          <a href="#top" className={footerLink}>
            <ArrowUp className="size-4" aria-hidden />
            맨 위로
          </a>
        </div>
      </div>
    </footer>
  );
}
