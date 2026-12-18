import { FolderGit2, Hammer, Mail } from "lucide-react";

import type { Project } from "@/data/projects";
import { Hero } from "@/components/home/hero";
import { ProjectExplorer } from "@/components/home/project-explorer";
import { UpdateTimeline } from "@/components/home/update-timeline";
import { siteConfig } from "@/config/site";

/** 홈 화면 전체. 정렬·숨김 처리를 마친 프로젝트 목록을 받는다 */
export function HomeContent({ projects }: { projects: Project[] }) {
  return (
    <>
      <Hero />
      {projects.length > 0 ? <UpdateTimeline projects={projects} /> : null}

      <section id="projects" aria-labelledby="projects-title" className="container-page mt-section">
        <h2 id="projects-title" data-pile className="text-xl font-semibold sm:text-2xl">
          프로젝트
        </h2>
        {projects.length === 0 ? <EmptyProjects /> : <ProjectExplorer projects={projects} />}
      </section>

      <section id="contact" aria-labelledby="contact-title" className="container-page mt-section">
        <h2 id="contact-title" data-pile className="text-xl font-semibold sm:text-2xl">
          문의
        </h2>
        <p className="mt-3 text-muted-foreground">버그 제보나 아이디어는 인스타그램 DM 또는 이메일로 보내 주세요. 소스 코드는 GitHub에 있어요.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={siteConfig.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity duration-fast hover:opacity-90"
          >
            인스타그램 DM 보내기
          </a>
          {siteConfig.emails.map((email) => (
            <a
              key={email}
              href={`mailto:${email}`}
              className="inline-flex h-touch min-w-0 items-center gap-2 rounded-lg border border-border px-5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
            >
              <Mail className="size-4 shrink-0" aria-hidden />
              <span className="sr-only">이메일 </span>
              <span className="truncate">{email}</span>
            </a>
          ))}
          <a
            href={siteConfig.github.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch min-w-0 items-center gap-2 rounded-lg border border-border px-5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
          >
            <FolderGit2 className="size-4 shrink-0" aria-hidden />
            <span className="truncate">github.com/{siteConfig.github.user}</span>
            <span className="sr-only"> (새 창)</span>
          </a>
        </div>
      </section>
    </>
  );
}

function EmptyProjects() {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center backdrop-blur-sm">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Hammer className="size-6" aria-hidden />
      </span>
      <p data-pile className="mt-5 text-lg font-semibold">
        첫 프로젝트를 준비하고 있어요
      </p>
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
  );
}
