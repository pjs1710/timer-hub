export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const THEME_CHANGE_EVENT = "themepreferencechange";
/** 서버 렌더와 JS 미동작 환경의 기본 테마 (CLAUDE.md §5-6: 다크 기본) */
export const DEFAULT_RESOLVED_THEME: ResolvedTheme = "dark";

/**
 * <head>에서 첫 페인트 전에 실행되는 인라인 스크립트.
 * 저장된 선호값(없으면 system)을 읽어 <html data-theme>를 정한다.
 * localStorage 접근은 인앱 브라우저·시크릿 모드에서 막힐 수 있어 try/catch로 감싼다.
 */
export const themeInitScript = `(function(){var d=document.documentElement,p="system";try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(s==="light"||s==="dark"||s==="system")p=s}catch(e){}var r=p;if(p==="system"){r=${JSON.stringify(DEFAULT_RESOLVED_THEME)};try{r=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}catch(e){}}d.setAttribute("data-theme",r);d.setAttribute("data-theme-pref",p)})()`;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function readStoredPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref !== "system") return pref;
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return DEFAULT_RESOLVED_THEME;
  }
}

export function applyTheme(pref: ThemePreference): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", resolveTheme(pref));
  root.setAttribute("data-theme-pref", pref);
}

export function storePreference(pref: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // 저장이 막힌 환경에서는 이번 방문에만 적용된다.
  }
}
