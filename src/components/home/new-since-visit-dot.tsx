"use client";

import { useSyncExternalStore } from "react";

import {
  getServerPreviousVisit,
  isUpdatedSince,
  readPreviousVisit,
  subscribeNever,
} from "@/lib/last-visit";
import { cn } from "@/lib/utils";

/** 마지막 방문 이후 업데이트된 항목에 붙는 점. 서버 렌더에서는 그리지 않는다 */
export function NewSinceVisitDot({ updatedAt, className }: { updatedAt: string; className?: string }) {
  const previous = useSyncExternalStore(subscribeNever, readPreviousVisit, getServerPreviousVisit);
  if (!isUpdatedSince(updatedAt, previous)) return null;

  return (
    <span className={cn("relative inline-flex size-2.5", className)}>
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
      <span className="sr-only">지난 방문 이후 업데이트됨</span>
    </span>
  );
}
