"use client";

import { useCallback, useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import {
  applyTheme,
  readStoredPreference,
  storePreference,
  THEME_CHANGE_EVENT,
  type ThemePreference,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const NEXT: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

const LABEL: Record<ThemePreference, string> = {
  system: "시스템 설정",
  light: "라이트",
  dark: "다크",
};

function subscribe(onChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** 서버 스냅샷은 항상 system → 하이드레이션 후 실제 값으로 다시 그린다(불일치 오류 없음). */
const getServerSnapshot = (): ThemePreference => "system";

export function ThemeToggle({ className }: { className?: string }) {
  const pref = useSyncExternalStore(subscribe, readStoredPreference, getServerSnapshot);

  // 개발 모드 Strict Mode 재마운트가 <html> 속성을 지우므로 다시 적용 (프로덕션에서는 변화 없음)
  useLayoutEffect(() => {
    applyTheme(readStoredPreference());
  }, []);

  // system 선택 시 OS 테마 변경을 따라간다
  useEffect(() => {
    if (pref !== "system") return;
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia("(prefers-color-scheme: light)");
    } catch {
      return;
    }
    const onChange = () => applyTheme("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [pref]);

  const cycle = useCallback(() => {
    const next = NEXT[readStoredPreference()];
    storePreference(next);
    applyTheme(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const Icon = pref === "light" ? Sun : pref === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`테마: ${LABEL[pref]} (눌러서 ${LABEL[NEXT[pref]]}로 변경)`}
      title={`테마: ${LABEL[pref]}`}
      className={cn(
        "inline-flex size-touch shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
