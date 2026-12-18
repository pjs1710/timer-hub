import { getVisibleProjects, projects, type Project } from "@/data/projects";
import { sampleProjects } from "@/data/sample-projects";

/**
 * 상세 화면·검색에서 쓰는 전체 목록.
 * 개발 모드에서는 /dev/preview 확인용 가상 프로젝트도 포함한다 (프로덕션에서는 실제 프로젝트만).
 */
export const catalog: Project[] = getVisibleProjects(
  process.env.NODE_ENV === "production" ? projects : [...projects, ...sampleProjects],
);

export function findProject(slug: string): Project | undefined {
  return catalog.find((p) => p.slug === slug);
}

/**
 * 상세 페이지 generateStaticParams.
 * Cache Components는 빈 배열을 허용하지 않으므로, 프로젝트가 0개면 placeholder 하나를 넣고 페이지에서 notFound() 처리한다.
 */
export const PLACEHOLDER_SLUG = "__placeholder__";

export function projectStaticParams(): { slug: string }[] {
  return catalog.length > 0 ? catalog.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}
