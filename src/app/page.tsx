import { Hammer, Mail } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getVisibleProjects } from "@/data/projects";

/**
 * Phase 1: 레이아웃·토큰 검수용 기본 화면.
 * 히어로 마스코트, 타임라인, 필터 칩, bento 그리드는 Phase 2에서 구현한다.
 */
export default function HomePage() {
  const projects = getVisibleProjects();

  return (
    <>
      <section aria-labelledby="hero-title" className="container-page pt-12 pb-8 sm:pt-20">
        <h1 id="hero-title" data-pile className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          안녕하세요, 직접 만든 작은 앱들을 모아 둔 곳이에요.
        </h1>
        <p className="mt-4 max-w-prose text-base text-muted-foreground sm:text-lg">
          {siteConfig.description}
        </p>
      </section>

      <section id="projects" aria-labelledby="projects-title" className="container-page mt-section">
        <h2 id="projects-title" data-pile className="text-xl font-semibold sm:text-2xl">
          프로젝트
        </h2>
        {projects.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center backdrop-blur-sm">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Hammer className="size-6" aria-hidden />
            </span>
            <p data-pile className="mt-5 text-lg font-semibold">첫 프로젝트를 준비하고 있어요</p>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              완성되는 대로 하나씩 올리고, 짧은 데모 영상으로 어떤 앱인지 보여 드릴게요.
            </p>
            <a
              href={siteConfig.instagram.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-touch items-center rounded-lg border border-border px-5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
            >
              인스타그램에서 소식 받기
            </a>
          </div>
        ) : (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.slug} className="rounded-xl border border-border bg-card p-5 text-card-foreground">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.summary}</p>
                {p.version ? (
                  <p className="mt-3 text-xs text-muted-foreground tabular-nums">
                    v{p.version} · {p.updatedAt}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="contact" aria-labelledby="contact-title" className="container-page mt-section">
        <h2 id="contact-title" data-pile className="text-xl font-semibold sm:text-2xl">
          문의
        </h2>
        <p className="mt-3 text-muted-foreground">
          버그 제보나 아이디어는 인스타그램 DM 또는 이메일로 보내 주세요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={siteConfig.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity duration-fast hover:opacity-90"
          >
            인스타그램 DM 보내기
          </a>
          <a
            href={`mailto:${siteConfig.email}`}
            className="inline-flex h-touch items-center gap-2 rounded-lg border border-border px-5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
          >
            <Mail className="size-4" aria-hidden />
            {siteConfig.email}
          </a>
        </div>
      </section>
    </>
  );
}
