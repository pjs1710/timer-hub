"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Download, ExternalLink, FileText, Gamepad2, type LucideIcon } from "lucide-react";

import type { ActionKind, Project } from "@/data/projects";
import { NewSinceVisitDot } from "@/components/home/new-since-visit-dot";
import { ProjectMedia } from "@/components/home/project-media";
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
  const ActionIcon = ACTION_ICON[project.primary.kind];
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
        <NewSinceVisitDot updatedAt={project.updatedAt} className="absolute top-3 right-3" />
      </div>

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

        <h3 id={`p-${project.slug}-title`} className="mt-3 text-lg font-semibold tracking-tight">
          {project.title}
        </h3>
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
          <a
            href={project.primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-touch flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity duration-fast hover:opacity-90"
          >
            <ActionIcon className="size-4" aria-hidden />
            {project.primary.label}
            <span className="sr-only"> (새 창)</span>
          </a>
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
