export type Season = "spring" | "summer" | "autumn" | "winter";

export const SEASON_LABEL: Record<Season, string> = {
  spring: "봄",
  summer: "여름",
  autumn: "가을",
  winter: "겨울",
};

export function isSeason(value: unknown): value is Season {
  return value === "spring" || value === "summer" || value === "autumn" || value === "winter";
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

/** `?season=` 미리보기 값을 우선하고, 없으면 오늘 날짜로 정한다 (클라이언트 전용) */
export function currentSeason(): Season {
  try {
    const preview = new URLSearchParams(window.location.search).get("season");
    if (isSeason(preview)) return preview;
  } catch {
    // 무시
  }
  return seasonOf(new Date());
}

// ── 켜기/끄기 설정 ─────────────────────────────────────────
export const PARTICLES_STORAGE_KEY = "season-particles";
export const PARTICLES_CHANGE_EVENT = "seasonparticleschange";

export function readParticlesEnabled(): boolean {
  try {
    return window.localStorage.getItem(PARTICLES_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function storeParticlesEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(PARTICLES_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // 저장이 막힌 환경에서는 이번 방문에만 적용된다.
  }
  window.dispatchEvent(new Event(PARTICLES_CHANGE_EVENT));
}

export function subscribeParticlesEnabled(onChange: () => void): () => void {
  window.addEventListener(PARTICLES_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PARTICLES_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
