import type { ActionKind, Platform, Project, ProjectStatus } from "@/data/projects";

export const PLATFORM_LABEL: Record<Platform, string> = {
  "windows-portable": "Windows",
  "windows-installer": "Windows 설치형",
  mac: "Mac",
  web: "Web",
  "mobile-web": "모바일 웹",
};

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  new: "NEW",
  updated: "UPDATED",
  temporary: "임시",
  deprecated: "지원 종료",
};

export const ACTION_LABEL: Record<ActionKind, string> = {
  download: "다운로드",
  web: "웹에서 열기",
  game: "플레이",
  docs: "문서 보기",
};

// ── 필터 칩 (CLAUDE.md §5-2) ─────────────────────────────────
export type FilterId = "all" | "windows" | "mac" | "web" | "game";

export const FILTERS: readonly { id: FilterId; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "windows", label: "Windows" },
  { id: "mac", label: "Mac" },
  { id: "web", label: "Web" },
  { id: "game", label: "게임" },
];

export function matchesFilter(filter: FilterId, project: Project): boolean {
  switch (filter) {
    case "all":
      return true;
    case "windows":
      return project.platforms.some((p) => p === "windows-portable" || p === "windows-installer");
    case "mac":
      return project.platforms.includes("mac");
    case "web":
      return project.platforms.some((p) => p === "web" || p === "mobile-web");
    case "game":
      return project.category === "game";
  }
}

// ── 표시 형식 ───────────────────────────────────────────────
/** 4718592 → "4.5MB" */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 100 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, "")}${units[unit]}`;
}

/** "2026-12-10" → "2026.12.10" (로케일·시간대에 따라 달라지지 않게 문자열로 처리) */
export function formatDate(iso: string): string {
  return iso.slice(0, 10).replace(/-/g, ".");
}

/** updatedAt 내림차순 최신 n개 (업데이트 타임라인) */
export function latestUpdates(projects: readonly Project[], n = 5): Project[] {
  return [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, n);
}
