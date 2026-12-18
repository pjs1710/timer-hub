import { cn } from "@/lib/utils";

/**
 * 오리지널 로고: 둥근 사각형 안의 시계 바늘 + 허브 점.
 * 기존 캐릭터·상표 요소를 쓰지 않는다 (CLAUDE.md §2).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden
      focusable="false"
    >
      <rect x="2" y="2" width="28" height="28" rx="9" className="fill-primary" />
      <path
        d="M16 9v7l5 3"
        fill="none"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
      <circle cx="16" cy="16" r="2.25" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark />
      <span>timer-hub</span>
    </span>
  );
}
