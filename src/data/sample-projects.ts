import { releaseAssetUrl, type Project } from "@/data/projects";

/**
 * 개발용 가상 프로젝트. /dev/preview 에서만 쓰고, 실제 사이트에는 나오지 않는다.
 * 기존 IP 이름은 쓰지 않는다 (CLAUDE.md §2).
 * /dev-samples/ 영상은 로컬에서만 만들어 두는 파일이다 (.gitignore).
 */
export const sampleProjects: Project[] = [
  {
    slug: "focus-timer",
    title: "포커스 타이머",
    summary: "작업 표시줄 옆에 붙어 있는 가벼운 집중 타이머. 설치 없이 바로 실행됩니다.",
    category: "app",
    platforms: ["windows-portable", "windows-installer"],
    demo: { kind: "file", src: "/dev-samples/demo.webm", poster: "/dev-samples/demo-poster.png" },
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
    updatedAt: "2026-12-16",
    changelog: [{ version: "1.2.0", date: "2026-12-16", notes: ["창 항상 위 옵션 추가"] }],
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
    demo: { kind: "youtube", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" },
    primary: { kind: "web", label: "웹에서 열기", href: "https://example.com/palette-picker" },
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
    primary: { kind: "game", label: "바로 플레이", href: "https://example.com/pocket-dodge" },
    version: "1.0.0",
    updatedAt: "2026-10-15",
    order: 3,
  },
  {
    slug: "clip-shelf",
    title: "클립 선반",
    summary: "복사한 텍스트를 최근 50개까지 모아 두고 단축키로 다시 붙여 넣는 Mac 메뉴 막대 앱.",
    category: "app",
    platforms: ["mac"],
    primary: {
      kind: "download",
      label: "Mac용 다운로드",
      href: releaseAssetUrl("clip-shelf", "ClipShelf.dmg"),
    },
    downloads: [
      {
        platform: "mac",
        fileName: "ClipShelf.dmg",
        href: releaseAssetUrl("clip-shelf", "ClipShelf.dmg"),
        sizeBytes: 12_582_912,
      },
    ],
    version: "0.9.0",
    updatedAt: "2026-09-02",
    status: "temporary",
    order: 4,
  },
  {
    slug: "old-memo",
    title: "옛날 메모장",
    summary: "처음 만들어 본 Windows 메모 앱. 더 이상 업데이트하지 않습니다.",
    category: "app",
    platforms: ["windows-portable"],
    primary: {
      kind: "download",
      label: "Windows용 다운로드",
      href: releaseAssetUrl("old-memo", "OldMemo.exe"),
    },
    version: "0.1.0",
    updatedAt: "2025-03-01",
    status: "deprecated",
    order: 9,
  },
];
