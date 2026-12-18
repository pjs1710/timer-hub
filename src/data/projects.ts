/**
 * 모든 프로젝트를 이 파일 한 곳에서 관리한다 (CLAUDE.md §6).
 * `projects` 배열에 항목을 추가하면 카드와 상세 화면이 자동으로 생긴다.
 * 설치 파일은 저장소에 커밋하지 않고 GitHub Releases 주소로 연결한다.
 */

export type Platform =
  | "windows-portable"
  | "windows-installer"
  | "mac"
  | "web"
  | "mobile-web";
export type ActionKind = "download" | "web" | "game" | "docs";
export type Category = "app" | "game" | "tool" | "service";
export type ProjectStatus = "new" | "updated" | "temporary" | "deprecated";

export interface DownloadAsset {
  platform: Platform;
  fileName: string;
  /** GitHub Releases latest URL */
  href: string;
  sizeBytes?: number;
  sha256?: string;
}

export interface ChangelogEntry {
  version: string;
  /** ISO 날짜 (YYYY-MM-DD) */
  date: string;
  notes: string[];
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  platforms: Platform[];
  /** /projects/covers/{slug}.webp */
  cover?: string;
  /** /projects/previews/{slug}.webm */
  previewVideo?: string;
  primary: { kind: ActionKind; label: string; href: string };
  downloads?: DownloadAsset[];
  /** 외부 문서(Notion 등)를 쓸 때 */
  detailHref?: string;
  version?: string;
  /** ISO 날짜 (YYYY-MM-DD) */
  updatedAt: string;
  changelog?: ChangelogEntry[];
  status?: ProjectStatus;
  /** bento 큰 카드 */
  featured?: boolean;
  order: number;
  hidden?: boolean;
}

const GITHUB_USER = "pjs1710";

/** `https://github.com/{user}/{repo}/releases/latest/download/{file}` */
export function releaseAssetUrl(repo: string, fileName: string): string {
  return `https://github.com/${GITHUB_USER}/${repo}/releases/latest/download/${encodeURIComponent(fileName)}`;
}

// ─────────────────────────────────────────────────────────────
// 샘플 데이터: 가상 프로젝트 3개. 실제 프로젝트가 생기면 교체한다.
// ─────────────────────────────────────────────────────────────
export const projects: Project[] = [
  {
    slug: "focus-timer",
    title: "포커스 타이머",
    summary: "작업 표시줄 옆에 붙어 있는 가벼운 집중 타이머. 설치 없이 바로 실행됩니다.",
    category: "app",
    platforms: ["windows-portable"],
    primary: {
      kind: "download",
      label: "Windows용 다운로드",
      href: releaseAssetUrl("focus-timer", "FocusTimer-portable.exe"),
    },
    downloads: [
      {
        platform: "windows-portable",
        fileName: "FocusTimer-portable.exe",
        href: releaseAssetUrl("focus-timer", "FocusTimer-portable.exe"),
        sizeBytes: 4_718_592,
      },
    ],
    version: "1.2.0",
    updatedAt: "2026-12-10",
    changelog: [
      {
        version: "1.2.0",
        date: "2026-12-10",
        notes: ["창 항상 위 옵션 추가", "알림음 볼륨 조절"],
      },
      { version: "1.0.0", date: "2026-11-02", notes: ["첫 공개"] },
    ],
    status: "updated",
    featured: true,
    order: 1,
  },
  {
    slug: "palette-picker",
    title: "팔레트 피커",
    summary: "이미지를 올리면 대표 색 5가지를 뽑아 CSS 변수로 복사해 주는 웹 도구.",
    category: "tool",
    platforms: ["web"],
    primary: {
      kind: "web",
      label: "웹에서 열기",
      href: "https://example.com/palette-picker",
    },
    version: "0.3.1",
    updatedAt: "2026-11-24",
    status: "new",
    order: 2,
  },
  {
    slug: "pocket-dodge",
    title: "포켓 닷지",
    summary: "떨어지는 블록을 손가락 하나로 피하는 1분짜리 모바일 웹 미니게임.",
    category: "game",
    platforms: ["mobile-web", "web"],
    primary: {
      kind: "game",
      label: "바로 플레이",
      href: "https://example.com/pocket-dodge",
    },
    version: "1.0.0",
    updatedAt: "2026-10-15",
    order: 3,
  },
];

/** 정렬: order 오름차순, 같으면 updatedAt 내림차순. hidden은 제외. */
export function getVisibleProjects(list: readonly Project[] = projects): Project[] {
  // toSorted 대신 filter+sort: 구형 인앱 브라우저(WebView)에서도 동작하도록
  return list
    .filter((p) => !p.hidden)
    .sort((a, b) => a.order - b.order || b.updatedAt.localeCompare(a.updatedAt));
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug && !p.hidden);
}
