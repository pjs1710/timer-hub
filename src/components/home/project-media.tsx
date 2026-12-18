"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Play } from "lucide-react";

import { youtubeId, type Project } from "@/data/projects";
import { readReducedMotion, subscribeReducedMotion } from "@/lib/season";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const readCanHover = () => {
  try {
    return window.matchMedia(HOVER_QUERY).matches;
  } catch {
    return false;
  }
};
const subscribeCanHover = (cb: () => void) => {
  let mql: MediaQueryList;
  try {
    mql = window.matchMedia(HOVER_QUERY);
  } catch {
    return () => {};
  }
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const serverFalse = () => false;

interface ProjectMediaProps {
  project: Project;
  /** 카드에 마우스가 올라가 있거나 키보드 포커스가 있는지 (데스크톱 미리보기 재생) */
  active: boolean;
  /** 첫 화면에 보이는 큰 카드면 이미지 우선 로드 */
  priority?: boolean;
  sizes: string;
}

/**
 * 카드 썸네일 영역 (16:9).
 * 데모 영상(파일)은 muted loop 미리보기: 데스크톱은 hover, 모바일은 화면에 들어오면 재생.
 * YouTube는 썸네일만, 아무것도 없으면 가짜 데스크톱 창 프레임.
 */
export function ProjectMedia({ project, active, priority, sizes }: ProjectMediaProps) {
  const demo = project.demo;

  if (demo?.kind === "file") {
    return (
      <DemoPreview
        src={demo.src}
        poster={demo.poster ?? project.cover}
        title={project.title}
        active={active}
      />
    );
  }

  if (project.cover) {
    return (
      <Image
        src={project.cover}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-slow ease-standard group-hover:scale-[1.02]"
      />
    );
  }

  if (demo?.kind === "youtube") {
    const id = youtubeId(demo.url);
    if (id) {
      return (
        <>
          <Image
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-slow ease-standard group-hover:scale-[1.02]"
          />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
            <Play className="size-3 fill-current" aria-hidden />
            영상
          </span>
        </>
      );
    }
  }

  return <WindowFrame title={project.title} />;
}

function DemoPreview({
  src,
  poster,
  title,
  active,
}: {
  src: string;
  poster?: string;
  title: string;
  active: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const canHover = useSyncExternalStore(subscribeCanHover, readCanHover, serverFalse);
  const reduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, serverFalse);

  // 데스크톱: 카드 hover/포커스 동안만 재생
  useEffect(() => {
    const video = ref.current;
    if (!video || !canHover || reduced) return;
    if (active) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [active, canHover, reduced]);

  // 모바일(터치): 화면에 60% 이상 보이면 재생
  useEffect(() => {
    const video = ref.current;
    if (!video || canHover || reduced || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.6 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [canHover, reduced]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
      data-title={title}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

/** 썸네일이 없을 때: 가짜 데스크톱 창 ("— □ ×") */
export function WindowFrame({ title }: { title: string }) {
  return (
    <div className="absolute inset-0 flex flex-col px-4 pt-12 pb-4 sm:px-5 sm:pb-5" aria-hidden>
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background/70 shadow-sm">
        <div className="flex h-7 items-center justify-between border-b border-border bg-muted px-3 text-[11px] text-muted-foreground">
          <span className="truncate">{title}</span>
          <span className="flex gap-2.5 font-mono tracking-tight">
            <span>—</span>
            <span>□</span>
            <span>×</span>
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <span className="text-3xl font-bold text-muted-foreground/40">{title.slice(0, 1)}</span>
        </div>
      </div>
    </div>
  );
}
