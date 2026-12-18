export type Season = "spring" | "summer" | "autumn" | "winter";
/** 사용자가 고른 값: 자동(오늘 날짜), 특정 계절, 끄기 */
export type SeasonChoice = "auto" | Season | "off";

export const SEASONS: readonly Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASON_LABEL: Record<Season, string> = {
  spring: "봄",
  summer: "여름",
  autumn: "가을",
  winter: "겨울",
};

export function isSeason(value: unknown): value is Season {
  return value === "spring" || value === "summer" || value === "autumn" || value === "winter";
}

export function isSeasonChoice(value: unknown): value is SeasonChoice {
  return value === "auto" || value === "off" || isSeason(value);
}

/** 한국 기준 계절: 3~5 봄, 6~8 여름, 9~11 가을, 12~2 겨울 (Asia/Seoul 기준 월) */
export function seasonOf(date: Date): Season {
  let month: number;
  try {
    month = Number(
      new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "Asia/Seoul" }).format(date),
    );
  } catch {
    month = date.getMonth() + 1;
  }
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

/** 오늘의 계절 (클라이언트 전용 스냅샷). 페이지를 연 동안에는 바뀌지 않는다고 본다 */
export function readTodaySeason(): Season {
  return seasonOf(new Date());
}
export const subscribeNever = (): (() => void) => () => {};

// ── 저장된 선택 ─────────────────────────────────────────────
export const SEASON_STORAGE_KEY = "season-choice";
export const SEASON_CHANGE_EVENT = "seasonchoicechange";

export function readSeasonChoice(): SeasonChoice {
  try {
    const stored = window.localStorage.getItem(SEASON_STORAGE_KEY);
    return isSeasonChoice(stored) ? stored : "auto";
  } catch {
    return "auto";
  }
}

export function storeSeasonChoice(choice: SeasonChoice): void {
  try {
    window.localStorage.setItem(SEASON_STORAGE_KEY, choice);
  } catch {
    // 저장이 막힌 환경(인앱 브라우저·시크릿 모드)에서는 이번 방문에만 적용된다.
  }
  window.dispatchEvent(new Event(SEASON_CHANGE_EVENT));
}

export function subscribeSeasonChoice(onChange: () => void): () => void {
  window.addEventListener(SEASON_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SEASON_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * 실제로 보여 줄 계절 (클라이언트 전용). 끄기면 null.
 * 자동일 때만 `?season=` 미리보기 값을 따른다.
 */
export function readActiveSeason(): Season | "off" {
  const choice = readSeasonChoice();
  if (choice === "off") return "off";
  if (choice !== "auto") return choice;
  try {
    const preview = new URLSearchParams(window.location.search).get("season");
    if (isSeason(preview)) return preview;
  } catch {
    // 무시
  }
  return seasonOf(new Date());
}

// ── 기기의 '동작 줄이기' 설정 ────────────────────────────────
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function readReducedMotion(): boolean {
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

export function subscribeReducedMotion(onChange: () => void): () => void {
  let mql: MediaQueryList;
  try {
    mql = window.matchMedia(REDUCED_MOTION_QUERY);
  } catch {
    return () => {};
  }
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
