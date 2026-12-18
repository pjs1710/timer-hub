import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ProjectDetail } from "@/components/project/project-detail";
import { findProject, PLACEHOLDER_SLUG, projectStaticParams } from "@/data/catalog";

/**
 * 상세는 주소(slug)만으로 내용 전체가 정해지는 정적 페이지라 공유할 App Shell이 없다.
 * Suspense로 나누면 모달이 fallback → 내용 순으로 두 번 그려져 카드↔상세 shared element 전환이 끊기므로,
 * 내용이 준비된 뒤 한 번에 전환되도록 instant 검증에서 뺀다.
 */
export const instant = false;

/** 주소로 직접 들어온 상세 페이지 (CLAUDE.md §4-7) */
export function generateStaticParams() {
  return projectStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = slug === PLACEHOLDER_SLUG ? undefined : findProject(slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();
  const project = findProject(slug);
  if (!project) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl md:px-page-x md:pt-8">
      <div className="px-page-x pt-4 pb-3 md:px-0 md:pt-0">
        <Link
          href="/#projects"
          className="-ml-2 inline-flex h-touch items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          목록으로
        </Link>
      </div>
      <ProjectDetail project={project} variant="page" />
    </div>
  );
}
