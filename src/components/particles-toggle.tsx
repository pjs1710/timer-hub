"use client";

import { useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";

import {
  readParticlesEnabled,
  storeParticlesEnabled,
  subscribeParticlesEnabled,
} from "@/lib/season";
import { cn } from "@/lib/utils";

const getServerSnapshot = () => true;

/** 계절 파티클 끄기/켜기 (푸터) */
export function ParticlesToggle({ className }: { className?: string }) {
  const enabled = useSyncExternalStore(subscribeParticlesEnabled, readParticlesEnabled, getServerSnapshot);

  return (
    <button
      type="button"
      onClick={() => storeParticlesEnabled(!enabled)}
      className={cn(className)}
    >
      <Sparkles className="size-4" aria-hidden />
      {enabled ? "계절 효과 끄기" : "계절 효과 켜기"}
    </button>
  );
}
