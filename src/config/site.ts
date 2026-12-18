/**
 * 사이트 전역 설정.
 */
export const siteConfig = {
  name: "timer-hub",
  title: "timer-hub — 토이 프로젝트 모음",
  description: "직접 만든 Windows 앱, 웹앱, 미니게임을 한곳에서 내려받고 실행해 보세요.",
  instagram: {
    handle: "j_5eong2",
    href: "https://www.instagram.com/j_5eong2/",
  },
  /** 문의 이메일 (Contact 섹션에 순서대로 표시) */
  emails: ["timer973@naver.com", "jaeseong1710@gmail.com"],
  github: {
    user: "pjs1710",
    href: "https://github.com/pjs1710",
  },
} as const;

export type SiteConfig = typeof siteConfig;
