"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  Gamepad2,
  Search,
  type LucideIcon,
} from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useDownloadToast } from "@/components/project/download-link";
import { catalog } from "@/data/catalog";
import type { ActionKind } from "@/data/projects";
import { PLATFORM_LABEL } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const ACTION_ICON: Record<ActionKind, LucideIcon> = {
  download: Download,
  web: ExternalLink,
  game: Gamepad2,
  docs: FileText,
};

const CATEGORY_LABEL = { app: "앱", game: "게임", tool: "도구", service: "서비스" } as const;

const subscribeNever = () => () => {};
const readIsApple = () => {
  try {
    return /Mac|iPhone|iPad/.test(navigator.userAgent);
  } catch {
    return false;
  }
};

/**
 * ⌘K / Ctrl+K 커맨드 팔레트 (CLAUDE.md §5-2).
 * 프로젝트를 찾아 상세를 열거나, 바로 다운로드·실행한다.
 */
export function CommandPalette({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const notifyDownload = useDownloadToast();
  const isApple = useSyncExternalStore(subscribeNever, readIsApple, () => false);
  const shortcut = isApple ? "⌘K" : "Ctrl K";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="프로젝트 검색"
        aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
        title={`프로젝트 검색 (${shortcut})`}
        className={cn(
          "inline-flex h-touch min-w-touch shrink-0 items-center justify-center gap-2 rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted hover:text-foreground lg:rounded-lg lg:border lg:border-border lg:px-3",
          className,
        )}
      >
        <Search className="size-5 lg:size-4" aria-hidden />
        <span className="hidden text-sm lg:inline">검색</span>
        <kbd className="hidden rounded border border-border px-1.5 font-sans text-[11px] tabular-nums lg:inline">
          {shortcut}
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="프로젝트 검색"
        description="프로젝트 이름, 설명, 플랫폼으로 찾아보세요."
        className="sm:max-w-lg"
      >
        <Command>
          <CommandInput placeholder="프로젝트 검색…" />
          <CommandList className="max-h-[min(60dvh,24rem)]">
            <CommandEmpty>
              {catalog.length > 0 ? "검색 결과가 없어요." : "아직 등록된 프로젝트가 없어요."}
            </CommandEmpty>
            {catalog.length > 0 ? (
              <CommandGroup heading="프로젝트">
                {catalog.map((p) => (
                  <CommandItem
                    key={`open-${p.slug}`}
                    value={`open-${p.slug}`}
                    keywords={[p.title, p.summary, CATEGORY_LABEL[p.category], ...p.platforms.map((x) => PLATFORM_LABEL[x])]}
                    onSelect={() => run(() => router.push(`/projects/${p.slug}`))}
                    className="min-h-11"
                  >
                    <ArrowRight className="text-muted-foreground" aria-hidden />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium">{p.title}</span>
                      <span className="truncate text-xs text-muted-foreground">{p.summary}</span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
            {catalog.length > 0 ? (
              <CommandGroup heading="바로 실행">
                {catalog.map((p) => {
                  const Icon = ACTION_ICON[p.primary.kind];
                  return (
                    <CommandItem
                      key={`run-${p.slug}`}
                      value={`run-${p.slug}`}
                      keywords={[p.title, p.primary.label]}
                      onSelect={() =>
                        run(() => {
                          window.open(p.primary.href, "_blank", "noopener,noreferrer");
                          if (p.primary.kind === "download") notifyDownload();
                        })
                      }
                      className="min-h-11"
                    >
                      <Icon className="text-muted-foreground" aria-hidden />
                      <span>
                        {p.title}
                        <span className="text-muted-foreground"> · {p.primary.label}</span>
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ) : null}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
