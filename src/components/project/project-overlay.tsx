"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize2, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";

const CLOSE_DELAY_MS = 250; // 닫힘 애니메이션이 끝난 뒤 history를 되돌린다

/**
 * 목록에서 연 상세 화면 (CLAUDE.md §5-1).
 * 데스크톱은 가운데 모달, 모바일은 바텀시트(스와이프로 닫기).
 * URL은 /projects/[slug]로 바뀌어 공유·새로고침이 되고, 뒤로가기로 닫힌다.
 */
export function ProjectOverlay({
  slug,
  title,
  summary,
  children,
}: {
  slug: string;
  title: string;
  summary: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [open, setOpen] = useState(true);
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (closing.current) clearTimeout(closing.current);
  }, []);

  // 다른 화면으로 이동했는데 슬롯이 남아 있는 경우(닫은 직후, 로고 클릭 등)에는 그리지 않는다.
  // 소프트 이동에서는 이 컴포넌트가 그대로 유지되므로, 같은 프로젝트를 다시 열 때를 위해 닫힘 상태를 되돌린다.
  if (pathname !== `/projects/${slug}`) {
    if (!open) setOpen(true);
    return null;
  }

  const onOpenChange = (next: boolean) => {
    if (next) return;
    setOpen(false);
    closing.current = setTimeout(() => router.back(), CLOSE_DELAY_MS);
  };

  const fullPageLink = (
    // 일반 <a>: 소프트 이동이면 다시 모달로 가로채이므로 전체 페이지로 새로 연다
    <a
      href={`/projects/${slug}`}
      className="inline-flex size-touch items-center justify-center rounded-full text-muted-foreground transition-colors duration-fast hover:bg-muted hover:text-foreground"
    >
      <Maximize2 className="size-4" aria-hidden />
      <span className="sr-only">전체 페이지로 보기</span>
    </a>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="block max-h-[calc(100dvh-4rem)] w-full overflow-y-auto overscroll-contain p-0 sm:max-w-3xl"
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">{summary}</DialogDescription>
          <div className="sticky top-0 z-10 flex justify-end gap-1 p-2">
            <div className="flex gap-1 rounded-full bg-popover/80 p-0.5 backdrop-blur-md">
              {fullPageLink}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="inline-flex size-touch items-center justify-center rounded-full text-muted-foreground transition-colors duration-fast hover:bg-muted hover:text-foreground"
              >
                <X className="size-5" aria-hidden />
                <span className="sr-only">닫기</span>
              </button>
            </div>
          </div>
          <div className="-mt-16">{children}</div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92dvh]">
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        <DrawerDescription className="sr-only">{summary}</DrawerDescription>
        <div className="flex justify-end px-2">{fullPageLink}</div>
        <div className="overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
