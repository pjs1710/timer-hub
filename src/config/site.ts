/**
 * 사이트 전역 설정. 공개 배포 전에 TODO 값을 실제 값으로 바꾼다.
 */
export const siteConfig = {
  name: "timer-hub",
  title: "timer-hub — 토이 프로젝트 모음",
  description: "직접 만든 Windows 앱, 웹앱, 미니게임을 한곳에서 내려받고 실행해 보세요.",
  // TODO: 실제 인스타그램 핸들로 교체
  instagram: {
    handle: "your.instagram",
    href: "https://www.instagram.com/your.instagram/",
  },
  // TODO: 실제 문의 이메일로 교체
  email: "hello@example.com",
  github: {
    user: "pjs1710",
  },
} as const;

export type SiteConfig = typeof siteConfig;
