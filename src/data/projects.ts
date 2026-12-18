/**
 * 모든 프로젝트를 이 파일 한 곳에서 관리한다 (CLAUDE.md §6).
 * `projects` 배열에 항목을 추가하면 카드와 상세 화면이 자동으로 생긴다.
 * 설치 파일은 저장소에 커밋하지 않고 GitHub Releases 주소로 연결한다.
 */

export type Platform =
  | "windows-portable"
  | "windows-installer"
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

/** 프로젝트 설명 영상 */
export type DemoVideo =
  /** public/projects/demos/{slug}.webm|mp4 — 짧은 영상(10MB 이하 권장). 카드에서 muted loop 미리보기로도 쓴다 */
  | { kind: "file"; src: string; poster?: string }
  /** 긴 설명 영상. 상세 화면에서 클릭하면 재생 (youtube-nocookie) */
  | { kind: "youtube"; url: string };

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  platforms: Platform[];
  /** /projects/covers/{slug}.webp */
  cover?: string;
  /** 프로젝트 설명 영상 */
  demo?: DemoVideo;
  primary: { kind: ActionKind; label: string; href: string };
  downloads?: DownloadAsset[];
  /** 외부 문서(Notion 등)를 쓸 때 */
  detailHref?: string;
  /** 상세 화면 "설치 방법" (한 줄씩) */
  install?: string[];
  /** 상세 화면 "시스템 요구사항" (한 줄씩) */
  requirements?: string[];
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

/** youtube.com/watch?v=, youtu.be/, youtube.com/shorts/, /embed/ 주소에서 영상 ID를 뽑는다 */
export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1) || null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v) return v;
      const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/);
      return m ? m[1] : null;
    }
    return null;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 프로젝트 목록. 비어 있으면 사이트에 빈 상태 화면이 나온다.
//
// 추가 예시 (복사해서 배열 안에 붙여 넣고 값을 바꾼다):
//
// {
//   slug: "my-app",                       // 주소: /projects/my-app (영문 소문자·숫자·하이픈)
//   title: "내 앱",
//   summary: "한 줄 소개",
//   category: "app",                      // app | game | tool | service
//   platforms: ["windows-portable"],      // windows-portable | windows-installer | web | mobile-web
//   cover: "/projects/covers/my-app.webp",
//   demo: { kind: "file", src: "/projects/demos/my-app.webm", poster: "/projects/covers/my-app.webp" },
//   // 또는 demo: { kind: "youtube", url: "https://youtu.be/XXXXXXXXXXX" },
//   primary: {
//     kind: "download",                   // download | web | game | docs
//     label: "Windows용 다운로드",
//     href: releaseAssetUrl("my-app", "MyApp-portable.exe"),
//   },
//   downloads: [
//     { platform: "windows-portable", fileName: "MyApp-portable.exe", href: releaseAssetUrl("my-app", "MyApp-portable.exe") },
//   ],
//   version: "1.0.0",
//   updatedAt: "2026-12-18",
//   status: "new",
//   order: 1,
// },
// ─────────────────────────────────────────────────────────────
export const projects: Project[] = [];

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
