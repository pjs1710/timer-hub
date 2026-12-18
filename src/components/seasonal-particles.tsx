"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import {
  currentSeason,
  readParticlesEnabled,
  subscribeParticlesEnabled,
  type Season,
} from "@/lib/season";

type Theme = "dark" | "light";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  phase: number;
  color: string;
  alpha: number;
}

/** 테마별 색. 라이트 배경에서도 보이도록 채도·진하기를 따로 잡는다. */
const PALETTE: Record<Season, Record<Theme, string[]>> = {
  spring: {
    dark: ["#f9c6dc", "#f5a9c8", "#fde2ec"],
    light: ["#f08fb6", "#e879a8", "#f4a6c6"],
  },
  summer: {
    dark: ["#e6ff8a", "#c8f56a", "#fff59d"],
    light: ["#84cc16", "#a3c93a", "#ca8a04"],
  },
  autumn: {
    dark: ["#f59e0b", "#ea580c", "#dc2626", "#d97706"],
    light: ["#d97706", "#c2410c", "#b91c1c", "#b45309"],
  },
  winter: {
    dark: ["#ffffff", "#e6eef5", "#dbe7f3"],
    light: ["#9fb4c8", "#b4c6d8", "#8aa2b9"],
  },
};

/** 화면 면적에 비례한 개수 (모바일 성능 보호) */
function particleCount(season: Season, w: number, h: number): number {
  const density = season === "summer" ? 42_000 : season === "winter" ? 16_000 : 22_000;
  const max = season === "summer" ? 28 : season === "winter" ? 70 : 48;
  return Math.max(8, Math.min(max, Math.round((w * h) / density)));
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

function spawn(season: Season, theme: Theme, w: number, h: number, initial: boolean): Particle {
  const color = pick(PALETTE[season][theme]);
  const base: Particle = {
    x: rand(0, w),
    y: initial ? rand(0, h) : -20,
    vx: 0,
    vy: 0,
    size: 0,
    rot: rand(0, Math.PI * 2),
    vrot: 0,
    phase: rand(0, Math.PI * 2),
    color,
    alpha: 1,
  };
  switch (season) {
    case "winter":
      return { ...base, size: rand(1.2, 3.4), vy: rand(0.35, 1.0), vx: rand(-0.15, 0.15), alpha: rand(0.55, 0.95) };
    case "spring":
      return { ...base, size: rand(5.5, 9), vy: rand(0.45, 1.05), vx: rand(0.1, 0.45), vrot: rand(-0.02, 0.02), alpha: rand(0.65, 0.95) };
    case "autumn":
      return { ...base, size: rand(6, 11), vy: rand(0.55, 1.2), vx: rand(-0.3, 0.3), vrot: rand(-0.03, 0.03), alpha: rand(0.7, 0.95) };
    case "summer":
      return { ...base, y: rand(0, h), size: rand(1.6, 3), vx: rand(-0.25, 0.25), vy: rand(-0.2, 0.2), alpha: 0 };
  }
}

function draw(ctx: CanvasRenderingContext2D, season: Season, p: Particle, t: number) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = p.color;

  switch (season) {
    case "winter": {
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "spring": {
      // 꽃잎: 한쪽이 살짝 파인 타원
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + 0.35 * Math.abs(Math.sin(t / 700 + p.phase)));
      ctx.globalAlpha = p.alpha;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.8, s * 0.9, s * 0.6, 0, s);
      ctx.bezierCurveTo(-s * 0.9, s * 0.6, -s * 0.9, -s * 0.8, 0, -s);
      ctx.fill();
      break;
    }
    case "autumn": {
      // 낙엽: 끝이 뾰족한 잎 + 잎맥
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.75, -s * 0.2, 0, s);
      ctx.quadraticCurveTo(-s * 0.75, -s * 0.2, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(0, s * 1.15);
      ctx.stroke();
      break;
    }
    case "summer": {
      // 반딧불: 깜빡이는 빛 번짐
      const glow = 0.5 + 0.5 * Math.sin(t / 600 + p.phase);
      ctx.globalAlpha = 0.15 + 0.75 * glow;
      const r = p.size * 4;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, p.color);
      g.addColorStop(0.25, p.color);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function step(season: Season, p: Particle, dt: number, t: number, w: number, h: number): boolean {
  if (season === "summer") {
    // 천천히 떠다니며 방향을 조금씩 바꾼다
    p.vx += rand(-0.02, 0.02) * dt;
    p.vy += rand(-0.02, 0.02) * dt;
    p.vx = Math.max(-0.35, Math.min(0.35, p.vx));
    p.vy = Math.max(-0.3, Math.min(0.3, p.vy));
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < -20) p.x = w + 20;
    if (p.x > w + 20) p.x = -20;
    if (p.y < -20) p.y = h + 20;
    if (p.y > h + 20) p.y = -20;
    return true;
  }
  const sway = season === "winter" ? 0.35 : season === "spring" ? 0.6 : 0.9;
  p.x += (p.vx + Math.sin(t / 1200 + p.phase) * sway) * dt;
  p.y += p.vy * dt;
  p.rot += p.vrot * dt;
  return p.y < h + 24 && p.x > -40 && p.x < w + 40;
}

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

const getServerEnabled = () => false;

/**
 * 계절 파티클 배경 (CLAUDE.md §5-5).
 * 콘텐츠 뒤에 깔리는 고정 canvas. reduced-motion·끄기 설정·숨겨진 탭에서는 그리지 않는다.
 */
export function SeasonalParticles() {
  const enabled = useSyncExternalStore(subscribeParticlesEnabled, readParticlesEnabled, getServerEnabled);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const season = currentSeason();
    let theme = readTheme();
    let w = 0;
    let h = 0;
    const particles: Particle[] = [];
    let raf = 0;
    let last = 0;
    let running = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = particleCount(season, w, h);
      if (particles.length > target) particles.length = target;
      while (particles.length < target) particles.push(spawn(season, theme, w, h, true));
    };

    const frame = (t: number) => {
      // 60fps 기준 1 = 한 프레임. 탭 전환 뒤 큰 점프를 막는다
      const dt = last ? Math.min((t - last) / 16.667, 3) : 1;
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!step(season, p, dt, t, w, h)) particles[i] = spawn(season, theme, w, h, false);
        draw(ctx, season, particles[i], t);
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      if (motionQuery.matches) {
        stop();
        ctx.clearRect(0, 0, w, h);
      } else start();
    };
    // 테마가 바뀌면 색을 다시 고른다
    const themeObserver = new MutationObserver(() => {
      const next = readTheme();
      if (next === theme) return;
      theme = next;
      for (const p of particles) p.color = pick(PALETTE[season][theme]);
    });

    // 첫 렌더(LCP)를 방해하지 않도록 브라우저가 한가할 때 시작
    // (requestIdleCallback이 없는 iOS Safari 등은 setTimeout으로 대체)
    const boot = () => {
      resize();
      start();
    };
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(boot, { timeout: 1500 })
      : globalThis.setTimeout(boot, 300);

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      stop();
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else globalThis.clearTimeout(idle);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      themeObserver.disconnect();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
