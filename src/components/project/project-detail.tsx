import Link from "next/link";
import { ArrowUpRight, Download, ExternalLink, FileText, Gamepad2, ShieldAlert, type LucideIcon } from "lucide-react";

import type { ActionKind, Project } from "@/data/projects";
import { DemoPlayer } from "@/components/project/demo-player";
import { DownloadLink, WINDOWS_WARNING_HREF } from "@/components/project/download-link";
import { SharedElement } from "@/components/project/shared-element";
import { mediaTransitionName, titleTransitionName } from "@/lib/transition-names";
import { formatBytes, formatDate, PLATFORM_LABEL, STATUS_LABEL } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const ACTION_ICON: Record<ActionKind, LucideIcon> = {
  download: Download,
  web: ExternalLink,
  game: Gamepad2,
  docs: FileText,
};

/**
 * 프로젝트 상세 내용 (CLAUDE.md §4-7, §5-3).
 * 전체 페이지와 모달/바텀시트가 함께 쓴다.
 * - variant="page": 제목 h1, morph 항상
 * - variant="overlay": 제목 h2, morph는 데스크톱 모달에서만
 */
export function ProjectDetail({ project, variant }: { project: Project; variant: "page" | "overlay" }) {
  const Title = variant === "page" ? "h1" : "h2";
  const Section = variant === "page" ? "h2" : "h3";
  const morph = variant === "page" ? "always" : "desktop";
  const ActionIcon = ACTION_ICON[project.primary.kind];
  const PrimaryLink = project.primary.kind === "download" ? DownloadLink : "a";

  return (
    <article aria-labelledby="project-detail-title">
      <SharedElement name={mediaTransitionName(project.slug)} when={morph}>
        <div className="relative aspect-video overflow-hidden bg-muted md:rounded-xl">
          <DemoPlayer project={project} />
        </div>
      </SharedElement>

      <div className={cn("px-5 pt-5 md:px-0", variant === "overlay" && "md:px-6")}>
        <div className="flex flex-wrap items-center gap-1.5">
          {project.status ? (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-accent-foreground">
              {STATUS_LABEL[project.status]}
            </span>
          ) : null}
          {project.platforms.map((p) => (
            <span
              key={p}
              className="rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {PLATFORM_LABEL[p]}
            </span>
          ))}
        </div>

        <SharedElement name={titleTransitionName(project.slug)} when={morph}>
          <Title
            id="project-detail-title"
            className={cn(
              "mt-3 w-fit font-bold tracking-tight",
              variant === "page" ? "text-3xl sm:text-4xl" : "text-2xl",
            )}
          >
            {project.title}
          </Title>
        </SharedElement>
        <p className="mt-2 text-muted-foreground">{project.summary}</p>
        <p className="mt-2 flex flex-wrap gap-x-2 text-sm text-muted-foreground tabular-nums">
          {project.version ? <span>v{project.version}</span> : null}
          <span>
            <span className="sr-only">업데이트 </span>
            <time dateTime={project.updatedAt}>{formatDate(project.updatedAt)}</time>
          </span>
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <PrimaryLink
            href={project.primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity duration-fast hover:opacity-90"
          >
            <ActionIcon className="size-4" aria-hidden />
            {project.primary.label}
            <span className="sr-only"> (새 창)</span>
          </PrimaryLink>
          {project.detailHref ? (
            <a
              href={project.detailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-touch items-center gap-1.5 rounded-lg border border-border px-4 text-sm font-medium transition-colors duration-fast hover:bg-muted"
            >
              문서 보기
              <ArrowUpRight className="size-4" aria-hidden />
              <span className="sr-only"> (새 창)</span>
            </a>
          ) : null}
        </div>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 pb-8">
          {project.downloads && project.downloads.length > 0 ? (
            <section aria-labelledby="detail-downloads">
              <Section id="detail-downloads" className="text-base font-semibold">
                다운로드
              </Section>
              <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
                {project.downloads.map((d) => (
                  <li key={d.fileName} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{PLATFORM_LABEL[d.platform]}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {d.fileName}
                        {d.sizeBytes ? <span className="tabular-nums"> · {formatBytes(d.sizeBytes)}</span> : null}
                      </p>
                      {d.sha256 ? (
                        <p className="mt-1 truncate font-mono text-xs text-muted-foreground" title={d.sha256}>
                          SHA-256 {d.sha256}
                        </p>
                      ) : null}
                    </div>
                    <DownloadLink
                      href={d.href}
                      fileName={d.fileName}
                      className="inline-flex h-touch shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium transition-colors duration-fast hover:bg-muted"
                    >
                      <Download className="size-4" aria-hidden />
                      다운로드
                      <span className="sr-only"> {d.fileName}</span>
                    </DownloadLink>
                  </li>
                ))}
              </ul>
              <Link
                href={WINDOWS_WARNING_HREF}
                className="mt-2 inline-flex h-touch items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 transition-colors duration-fast hover:text-foreground hover:underline"
              >
                <ShieldAlert className="size-4" aria-hidden />
                Windows에서 실행이 막히나요?
              </Link>
            </section>
          ) : null}

          {project.install && project.install.length > 0 ? (
            <section aria-labelledby="detail-install">
              <Section id="detail-install" className="text-base font-semibold">
                설치 방법
              </Section>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-foreground">
                {project.install.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {project.requirements && project.requirements.length > 0 ? (
            <section aria-labelledby="detail-requirements">
              <Section id="detail-requirements" className="text-base font-semibold">
                시스템 요구사항
              </Section>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {project.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.changelog && project.changelog.length > 0 ? (
            <section aria-labelledby="detail-changelog">
              <Section id="detail-changelog" className="text-base font-semibold">
                변경 이력
              </Section>
              <ol className="mt-3 space-y-4 border-l border-border pl-4">
                {project.changelog.map((entry) => (
                  <li key={entry.version} className="relative">
                    <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-background bg-primary" />
                    <p className="text-sm font-semibold tabular-nums">
                      v{entry.version}
                      <span className="ml-2 font-normal text-muted-foreground">
                        <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                      </span>
                    </p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-muted-foreground">
                      {entry.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
