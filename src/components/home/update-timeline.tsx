import type { Project } from "@/data/projects";
import { NewSinceVisitDot } from "@/components/home/new-since-visit-dot";
import { formatDate, latestUpdates, STATUS_LABEL } from "@/lib/project-meta";

/** 히어로 아래 가로 타임라인: updatedAt 기준 최신 5개 (CLAUDE.md §5-4) */
export function UpdateTimeline({ projects }: { projects: Project[] }) {
  const items = latestUpdates(projects, 5);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="updates-title" className="container-page">
      <h2 id="updates-title" className="text-sm font-semibold text-muted-foreground">
        최근 업데이트
      </h2>
      <ol className="-mx-page-x mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-page-x pb-2 [scrollbar-width:thin] lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
        {items.map((p) => (
          <li key={p.slug} className="relative shrink-0 snap-start lg:min-w-0">
            <a
              href={`#p-${p.slug}`}
              className="flex h-full w-60 flex-col lg:w-auto rounded-xl border border-border bg-card/80 p-4 backdrop-blur-sm transition-colors duration-fast ease-standard hover:border-primary/40 hover:bg-card"
            >
              <span className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                <time dateTime={p.updatedAt}>{formatDate(p.updatedAt)}</time>
                {p.version ? <span>v{p.version}</span> : null}
                <NewSinceVisitDot updatedAt={p.updatedAt} className="ml-auto" />
              </span>
              <span className="mt-1.5 font-semibold">{p.title}</span>
              <span className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                {p.changelog?.[0]?.notes[0] ?? p.summary}
              </span>
              {p.status ? (
                <span className="mt-2 text-[11px] font-bold tracking-wide text-primary">
                  {STATUS_LABEL[p.status]}
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
