import { notFound } from "next/navigation";

import { ProjectDetail } from "@/components/project/project-detail";
import { ProjectOverlay } from "@/components/project/project-overlay";
import { findProject, PLACEHOLDER_SLUG, projectStaticParams } from "@/data/catalog";

/**
 * 상세는 주소(slug)만으로 내용 전체가 정해지는 정적 페이지라 공유할 App Shell이 없다.
 * Suspense로 나누면 모달이 fallback → 내용 순으로 두 번 그려져 카드↔상세 shared element 전환이 끊기므로,
 * 내용이 준비된 뒤 한 번에 전환되도록 instant 검증에서 뺀다.
 */
export const instant = false;

/** 목록에서 연 상세: /projects/[slug]를 가로채 모달·바텀시트로 띄운다 */
export function generateStaticParams() {
  return projectStaticParams();
}

export default async function ProjectModalPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();
  const project = findProject(slug);
  if (!project) notFound();

  return (
    <ProjectOverlay slug={project.slug} title={project.title} summary={project.summary}>
      <ProjectDetail project={project} variant="overlay" />
    </ProjectOverlay>
  );
}
