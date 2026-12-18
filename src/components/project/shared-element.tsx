"use client";

import { ViewTransition, type ReactNode } from "react";

import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";


/**
 * 카드 → 상세 화면 shared element 전환 (CLAUDE.md §5-1).
 * React <ViewTransition>은 브라우저 View Transitions API를 쓰고, 미지원 브라우저에서는 그냥 바뀐다.
 * `when="desktop"`: 모바일 바텀시트는 시트가 아래에서 올라오는 동작이 따로 있어 morph를 쓰지 않는다.
 */
export function SharedElement({
  name,
  enabled = true,
  when = "always",
  children,
}: {
  name: string;
  enabled?: boolean;
  when?: "always" | "desktop";
  children: ReactNode;
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  if (!enabled || (when === "desktop" && !isDesktop)) return <>{children}</>;
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
