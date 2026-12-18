"use client";

import { useRouter } from "next/navigation";
import { useCallback, type ComponentProps } from "react";
import { toast } from "sonner";

export const WINDOWS_WARNING_HREF = "/help/windows-warning";

/** 다운로드 시작 토스트 + Windows 경고 안내 링크 (CLAUDE.md §5-3) */
export function useDownloadToast() {
  const router = useRouter();
  return useCallback(
    (fileName?: string) => {
      toast.success("다운로드를 시작했어요", {
        id: "download-started",
        description: fileName ? `${fileName} · Windows가 실행을 막으면 안내를 확인하세요.` : "Windows가 실행을 막으면 안내를 확인하세요.",
        duration: 8000,
        action: { label: "안내 보기", onClick: () => router.push(WINDOWS_WARNING_HREF) },
      });
    },
    [router],
  );
}

/** 클릭하면 다운로드 토스트를 띄우는 링크 */
export function DownloadLink({
  fileName,
  onClick,
  ...props
}: ComponentProps<"a"> & { fileName?: string }) {
  const notify = useDownloadToast();
  return (
    <a
      {...props}
      onClick={(e) => {
        onClick?.(e);
        notify(fileName);
      }}
    />
  );
}
