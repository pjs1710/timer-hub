/**
 * 마지막 방문일 (CLAUDE.md §5-4).
 * 페이지를 처음 읽을 때 이전 방문일을 꺼내 기억해 두고, 오늘 날짜로 바꿔 저장한다.
 * localStorage는 인앱 브라우저·시크릿 모드에서 막힐 수 있어 반드시 try/catch로 감싼다.
 */
const STORAGE_KEY = "last-visit";

/** undefined = 아직 안 읽음, null = 첫 방문(또는 저장소 사용 불가) */
let previousVisit: string | null | undefined;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function readPreviousVisit(): string | null {
  if (previousVisit === undefined) {
    try {
      previousVisit = window.localStorage.getItem(STORAGE_KEY);
      window.localStorage.setItem(STORAGE_KEY, todayIso());
    } catch {
      previousVisit = null;
    }
  }
  return previousVisit;
}

export const subscribeNever = (): (() => void) => () => {};
export const getServerPreviousVisit = (): string | null => null;

/** 지난 방문 이후 업데이트됐는지. 첫 방문이면 표시하지 않는다 */
export function isUpdatedSince(updatedAt: string, previous: string | null): boolean {
  return previous !== null && updatedAt.slice(0, 10) > previous;
}
