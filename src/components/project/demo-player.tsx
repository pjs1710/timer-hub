"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";

import { youtubeId, type Project } from "@/data/projects";
import { WindowFrame } from "@/components/home/project-media";

/**
 * 상세 화면 데모 영상 (CLAUDE.md §5-2).
 * - 파일: 컨트롤이 있는 플레이어
 * - YouTube: 썸네일을 먼저 보여 주고, 누르면 youtube-nocookie iframe을 불러와 재생
 * - 영상이 없으면 커버 이미지 또는 가짜 창 프레임
 */
export function DemoPlayer({ project }: { project: Project }) {
  const demo = project.demo;

  if (demo?.kind === "file") {
    return (
      <video
        src={demo.src}
        poster={demo.poster ?? project.cover}
        controls
        playsInline
        preload="metadata"
        aria-label={`${project.title} 데모 영상`}
        className="absolute inset-0 size-full bg-black object-contain"
      />
    );
  }

  if (demo?.kind === "youtube") {
    const id = youtubeId(demo.url);
    if (id) return <YouTubeFacade id={id} title={project.title} />;
  }

  if (project.cover) {
    return <Image src={project.cover} alt="" fill loading="eager" sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />;
  }

  return <WindowFrame title={project.title} />;
}

function YouTubeFacade({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={`${title} 데모 영상`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group/play absolute inset-0 flex items-center justify-center"
    >
      <Image
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        fill
        loading="eager"
        sizes="(min-width: 768px) 768px, 100vw"
        className="object-cover"
      />
      <span className="absolute inset-0 bg-black/25 transition-colors duration-fast group-hover/play:bg-black/35" />
      <span className="relative inline-flex size-16 items-center justify-center rounded-full bg-white/95 text-black shadow-lg transition-transform duration-fast ease-standard group-hover/play:scale-105">
        <Play className="ml-1 size-7 fill-current" aria-hidden />
      </span>
      <span className="sr-only">{title} 데모 영상 재생 (YouTube)</span>
    </button>
  );
}
