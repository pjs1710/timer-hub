"use client";

import { useSyncExternalStore } from "react";
import { Toaster as Sonner } from "sonner";

type ResolvedTheme = "light" | "dark";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const readTheme = (): ResolvedTheme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/**
 * 토스트 영역. 사이트 테마 토글(<html data-theme>)을 따른다.
 * 오른쪽 아래에 계절 버튼이 있어 상단 바 바로 아래 가운데에 띄운다.
 */
export function Toaster() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);
  return (
    <Sonner
      theme={theme}
      position="top-center"
      offset={{ top: "calc(var(--header-height) + 0.75rem)" }}
      mobileOffset={{ top: "calc(var(--header-height) + 0.5rem)", left: "0.75rem", right: "0.75rem" }}
      containerAriaLabel="알림"
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !border-border !bg-popover !text-popover-foreground !font-sans",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground !font-semibold",
        },
      }}
    />
  );
}
