"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Download, ExternalLink, FileText, Gamepad2, type LucideIcon } from "lucide-react";

import type { ActionKind, Project } from "@/data/projects";
import { DownloadLink } from "@/components/project/download-link";
import { NewSinceVisitDot } from "@/components/home/new-since-visit-dot";
import { ProjectMedia } from "@/components/home/project-media";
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

const STATUS_STYLE: Record<NonNullable<Project["status"]>, string> = {
  new: "bg-primary text-primary-foreground",
  updated: "bg-accent text-accent-foreground",
  temporary: "bg-secondary text-secondary-foreground",
  deprecated: "bg-destructive/15 text-destructive",
};

export function ProjectCard({ project, priority }: { project: Project; priority?: boolean }) {
  const [active, setActive] = useState(false);
  // 이 카드의 상세가 열려 있으면 전환 이름을 상세 화면에 넘긴다 (같은 이름이 두 개면 전환이 깨진다)
  const params = useParams<{ slug?: string }>();
  const detailOpen = params?.slug === project.slug;
  const ActionIcon = ACTION_ICON[project.primary.kind];
  const PrimaryLink = project.primary.kind === "download" ? DownloadLink : "a";
  const firstSize = project.downloads?.find((d) => d.sizeBytes)?.sizeBytes;
  const detailHref = project.detailHref ?? `/projects/${project.slug}`;
  const detailExternal = Boolean(project.detailHref);
  const sizes = project.featured
    ? "(min-width: 1024px) 66vw, (min-width: 640px) 100vw, 100vw"
    : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

  return (
    <article
      id={`p-${project.slug}`}
      aria-labelledby={`p-${project.slug}-title`}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(false);
      }}
      className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition-[border-color,box-shadow] duration-base ease-standard hover:border-primary/40 hover:shadow-lg focus-within:border-primary/40"
    >
      <SharedElement name={mediaTransitionName(project.slug)} enabled={!detailOpen}>
      <div
        className={cn(
          "relative aspect-video overflow-hidden bg-muted",
          // bento 큰 카드: 옆 두 카드 높이에 맞춰 영상 영역을 늘린다
          project.featured && "lg:aspect-auto lg:min-h-64 lg:flex-1",
        )}
      >
        <ProjectMedia project={project} active={active} priority={priority} sizes={sizes} />
        {project.status ? (
          <span
            className={cn(
              "absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide",
              STATUS_STYLE[project.status],
            )}
          >
            {STATUS_LABEL[project.status]}
          </span>
        ) : null}
        {!detailExternal ? (
          // 썸네일을 눌러도 상세가 열린다 (키보드는 아래 '상세' 버튼으로)
          <Link href={detailHref} tabIndex={-1} aria-hidden className="absolute inset-0" />
        ) : null}
        <NewSinceVisitDot updatedAt={project.updatedAt} className="absolute top-3 right-3" />
      </div>
      </SharedElement>

      <div className={cn("flex flex-col p-5", !project.featured && "flex-1")}>
        <ul className="flex flex-wrap gap-1.5" aria-label="플랫폼">
          {project.platforms.map((p) => (
            <li
              key={p}
              className="rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {PLATFORM_LABEL[p]}
            </li>
          ))}
        </ul>

        <SharedElement name={titleTransitionName(project.slug)} enabled={!detailOpen}>
          <h3 id={`p-${project.slug}-title`} className="mt-3 w-fit text-lg font-semibold tracking-tight">
            {project.title}
          </h3>
        </SharedElement>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{project.summary}</p>

        <p className="mt-3 flex flex-wrap gap-x-2 text-xs text-muted-foreground tabular-nums">
          {project.version ? <span>v{project.version}</span> : null}
          {firstSize ? <span>{formatBytes(firstSize)}</span> : null}
          <span>
            <span className="sr-only">업데이트 </span>
            <time dateTime={project.updatedAt}>{formatDate(project.updatedAt)}</time>
          </span>
        </p>

        <div className="mt-auto flex gap-2 pt-5">
          <PrimaryLink
            href={project.primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity duration-fast hover:opacity-90"
          >
            <ActionIcon className="size-4" aria-hidden />
            {project.primary.label}
            <span className="sr-only"> (새 창)</span>
          </PrimaryLink>
          {detailExternal ? (
            <a
              href={detailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-touch items-center gap-1 rounded-lg border border-border px-3.5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
            >
              상세
              <ArrowUpRight className="size-4" aria-hidden />
              <span className="sr-only"> {project.title} (새 창)</span>
            </a>
          ) : (
            <Link
              href={detailHref}
              className="inline-flex h-touch items-center gap-1 rounded-lg border border-border px-3.5 text-sm font-medium transition-colors duration-fast hover:bg-muted"
            >
              상세
              <span className="sr-only"> {project.title}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
