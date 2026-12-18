"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

import type { Project } from "@/data/projects";
import { ProjectCard } from "@/components/home/project-card";
import { FILTERS, matchesFilter, type FilterId } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0, 0, 1] as const;

/** 필터 칩 + bento 카드 그리드 (CLAUDE.md §4, §5-1, §5-2) */
export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<FilterId>("all");

  const chips = useMemo(
    () =>
      FILTERS.map((f) => ({ ...f, count: projects.filter((p) => matchesFilter(f.id, p)).length })).filter(
        (f) => f.id === "all" || f.count > 0,
      ),
    [projects],
  );
  const shown = projects.filter((p) => matchesFilter(filter, p));
  // 칩이 '전체' 말고 두 종류 이상일 때만 필터가 의미 있다
  const showChips = projects.length > 1 && chips.length > 2;

  return (
    <MotionConfig reducedMotion="user">
      {showChips ? (
        <div role="group" aria-label="플랫폼 필터" className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {chips.map((chip) => {
            const selected = chip.id === filter;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(chip.id)}
                className={cn(
                  "relative inline-flex h-touch shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-fast",
                  selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="filter-chip-active"
                    transition={{ duration: 0.28, ease: EASE }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full border border-border" />
                )}
                <span className="relative">{chip.label}</span>
                <span className={cn("relative text-xs tabular-nums", selected ? "opacity-80" : "opacity-60")}>
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <motion.ul layout className="mt-6 grid grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((project, i) => (
            <motion.li
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.28, ease: EASE, delay: Math.min(i, 8) * 0.05 }}
              className={cn(project.featured && "sm:col-span-2 lg:row-span-2")}
            >
              <ProjectCard project={project} priority={i === 0 && project.featured} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </MotionConfig>
  );
}
