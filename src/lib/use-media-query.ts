"use client";

import { useCallback, useSyncExternalStore } from "react";

/** 미디어 쿼리 구독. 서버 렌더(하이드레이션)에서는 serverValue를 쓴다 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      let mql: MediaQueryList;
      try {
        mql = window.matchMedia(query);
      } catch {
        return () => {};
      }
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  const getSnapshot = useCallback(() => {
    try {
      return window.matchMedia(query).matches;
    } catch {
      return serverValue;
    }
  }, [query, serverValue]);
  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
}

export const DESKTOP_QUERY = "(min-width: 768px)";
