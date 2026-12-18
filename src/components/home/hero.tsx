import { siteConfig } from "@/config/site";

/**
 * 히어로 (CLAUDE.md §4-2).
 * 마스코트는 Phase 5에서 오리지널 인터랙션으로 교체한다. 지금은 자리만 잡아 둔 placeholder.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="container-page grid items-center gap-8 pt-12 pb-10 sm:pt-20 md:grid-cols-[1fr_auto]"
    >
      <div>
        <h1 id="hero-title" data-pile className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          안녕하세요, 직접 만든 작은 앱들을 모아 둔 곳이에요.
        </h1>
        <p className="mt-4 max-w-prose text-base text-muted-foreground sm:text-lg">{siteConfig.description}</p>
      </div>
      <MascotPlaceholder />
    </section>
  );
}

/** 오리지널 마스코트가 들어갈 자리 (기존 캐릭터 요소 없음, CLAUDE.md §2) */
function MascotPlaceholder() {
  return (
    <div
      aria-hidden
      className="relative mx-auto hidden size-44 items-center justify-center md:flex lg:size-52"
    >
      <div className="absolute inset-0 rounded-[2.5rem] bg-primary/15 blur-2xl" />
      <svg viewBox="0 0 120 120" className="relative size-full">
        <rect x="14" y="14" width="92" height="92" rx="30" className="fill-primary" />
        <circle cx="46" cy="58" r="6" className="fill-primary-foreground" />
        <circle cx="74" cy="58" r="6" className="fill-primary-foreground" />
        <path
          d="M50 76 q10 8 20 0"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-primary-foreground"
        />
        <path d="M60 14 v-6" strokeWidth="5" strokeLinecap="round" className="stroke-primary" />
        <circle cx="60" cy="6" r="5" className="fill-primary" />
      </svg>
    </div>
  );
}
