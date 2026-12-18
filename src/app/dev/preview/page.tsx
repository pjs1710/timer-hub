import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomeContent } from "@/components/home/home-content";
import { getVisibleProjects } from "@/data/projects";
import { sampleProjects } from "@/data/sample-projects";

export const metadata: Metadata = {
  title: "미리보기 (개발용)",
  robots: { index: false, follow: false },
};

/**
 * 개발 모드 전용: 가상 프로젝트로 카드·필터·타임라인이 어떻게 보이는지 확인한다.
 * 배포(프로덕션)에서는 404.
 */
export default function DevPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <HomeContent projects={getVisibleProjects(sampleProjects)} />;
}
