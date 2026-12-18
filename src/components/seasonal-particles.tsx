"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CalendarDays,
  CircleSlash,
  CloudRain,
  Droplets,
  Flower2,
  Leaf,
  Snowflake,
  type LucideIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  isSeasonChoice,
  readActiveSeason,
  readReducedMotion,
  readSeasonChoice,
  SEASON_LABEL,
  SEASONS,
  readTodaySeason,
  subscribeNever,
  storeSeasonChoice,
  subscribeReducedMotion,
  subscribeSeasonChoice,
  type Season,
  type SeasonChoice,
} from "@/lib/season";
import { cn } from "@/lib/utils";

type Theme = "dark" | "light";

/** 떨어지는 입자 */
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

/** 빗방울이 튀는 작은 물방울 (잠깐 보였다 사라짐) */
interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

/** 글자 위에 내려앉은 꽃잎·낙엽·물방울. x는 줄 왼쪽 기준, lift는 줄 윗변에서 위로 띄운 높이 */
interface Settled {
  x: number;
  lift: number;
  rot: number;
  size: number;
  color: string;
}

/** [data-pile] 요소의 실제 텍스트 한 줄 */
interface Line {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** 한 줄 위에 쌓인 것: 높이 지도(눈·적층용) + 개별 아이템 */
interface Pile {
  heights: Float32Array;
  items: Settled[];
  max: number;
}

const BIN = 3; // 높이 지도 한 칸의 폭(px)
/** 텍스트 사각형 윗변에서 글자 머리까지 내려오는 비율 (Pretendard 기준) */
const SURFACE_INSET = 0.07;
/** 줄을 지나갈 때 내려앉을 확률 */
const SETTLE_CHANCE: Record<Season, number> = {
  winter: 0.55,
  spring: 0.35,
  autumn: 0.3,
  summer: 0.22,
};

const PALETTE: Record<Season, Record<Theme, string[]>> = {
  spring: {
    dark: ["#f9c6dc", "#f5a9c8", "#fde2ec", "#f7b8d2"],
    light: ["#f08fb6", "#e879a8", "#f4a6c6", "#ec8fb8"],
  },
  summer: {
    dark: ["rgba(186,205,230,0.55)"],
    light: ["rgba(71,85,105,0.4)"],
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

const PILE_COLOR = {
  snowFill: { dark: "#f4f8fc", light: "#e3edf7" },
  snowShadow: { dark: "rgba(0,0,0,0.35)", light: "rgba(51,65,85,0.55)" },
  drop: { dark: "rgba(186,214,255,0.85)", light: "rgba(59,130,246,0.55)" },
} as const;

const CLEAR_LABEL: Record<Season, { text: string; icon: LucideIcon }> = {
  winter: { text: "눈 치우기", icon: Snowflake },
  spring: { text: "벚꽃잎 쓸기", icon: Flower2 },
  summer: { text: "빗방울 닦기", icon: Droplets },
  autumn: { text: "낙엽 쓸기", icon: Leaf },
};

/** 화면 면적에 비례한 개수 (모바일 성능 보호) */
function particleCount(season: Season, w: number, h: number): number {
  const density = { winter: 16_000, spring: 22_000, autumn: 24_000, summer: 11_000 }[season];
  const max = { winter: 70, spring: 48, autumn: 40, summer: 110 }[season];
  const min = season === "winter" ? 26 : season === "summer" ? 30 : 14;
  return Math.max(min, Math.min(max, Math.round((w * h) / density)));
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

function spawn(season: Season, theme: Theme, w: number, h: number, initial: boolean): Particle {
  const base: Particle = {
    x: rand(0, w),
    y: initial ? rand(-h * 0.2, h) : rand(-40, -10),
    vx: 0,
    vy: 0,
    size: 0,
    rot: rand(0, Math.PI * 2),
    vrot: 0,
    phase: rand(0, Math.PI * 2),
    color: pick(PALETTE[season][theme]),
    alpha: 1,
  };
  switch (season) {
    case "winter":
      return { ...base, size: rand(1.4, 3.4), vy: rand(0.45, 1.1), vx: rand(-0.15, 0.15), alpha: rand(0.6, 0.95) };
    case "spring":
      return { ...base, size: rand(5.5, 9), vy: rand(0.5, 1.1), vx: rand(0.1, 0.45), vrot: rand(-0.02, 0.02), alpha: rand(0.7, 0.95) };
    case "autumn":
      return { ...base, size: rand(7, 12), vy: rand(0.6, 1.25), vx: rand(-0.3, 0.3), vrot: rand(-0.03, 0.03), alpha: rand(0.75, 0.95) };
    case "summer":
      // 빗줄기: size = 길이
      return { ...base, x: rand(0, w + 80), size: rand(10, 20), vy: rand(8, 12), vx: -rand(1, 1.8) };
  }
}

function drawPetal(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.9, -s * 0.8, s * 0.9, s * 0.6, 0, s);
  ctx.bezierCurveTo(-s * 0.9, s * 0.6, -s * 0.9, -s * 0.8, 0, -s);
  ctx.fill();
}

function drawLeaf(ctx: CanvasRenderingContext2D, s: number) {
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
}

function drawFalling(ctx: CanvasRenderingContext2D, season: Season, p: Particle, t: number) {
  ctx.save();
  ctx.globalAlpha = p.alpha;
  if (season === "summer") {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    const k = p.size / p.vy;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * k, p.y - p.size);
    ctx.stroke();
  } else {
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    if (season === "winter") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (season === "spring") {
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + 0.35 * Math.abs(Math.sin(t / 700 + p.phase)));
      drawPetal(ctx, p.size);
    } else {
      ctx.rotate(p.rot);
      drawLeaf(ctx, p.size);
    }
  }
  ctx.restore();
}

/** 입자를 한 프레임 움직인다. 화면 밖으로 나가면 false */
function step(season: Season, p: Particle, dt: number, t: number, w: number, h: number): boolean {
  if (season === "summer") {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    return p.y < h + 20 && p.x > -40;
  }
  const sway = season === "winter" ? 0.35 : season === "spring" ? 0.6 : 0.9;
  p.x += (p.vx + Math.sin(t / 1200 + p.phase) * sway) * dt;
  p.y += p.vy * dt;
  p.rot += p.vrot * dt;
  return p.y < h + 24 && p.x > -40 && p.x < w + 40;
}

/** [data-pile] 요소의 텍스트 줄 사각형을 잰다 (스크롤·줄바꿈을 그대로 따라간다) */
function measureLines(range: Range): Line[] {
  const out: Line[] = [];
  document.querySelectorAll<HTMLElement>("[data-pile]").forEach((el) => {
    range.selectNodeContents(el);
    const merged: { left: number; right: number; top: number; bottom: number }[] = [];
    for (const r of Array.from(range.getClientRects())) {
      if (r.width < 4 || r.height < 4) continue;
      const same = merged.find((m) => Math.abs(m.top - r.top) < r.height / 2);
      if (same) {
        same.left = Math.min(same.left, r.left);
        same.right = Math.max(same.right, r.right);
      } else merged.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    for (const m of merged) {
      const height = m.bottom - m.top;
      out.push({ left: m.left, top: m.top + height * SURFACE_INSET, width: m.right - m.left, height });
    }
  });
  return out;
}

function newPile(line: Line): Pile {
  return {
    heights: new Float32Array(Math.max(1, Math.ceil(line.width / BIN))),
    items: [],
    max: Math.min(14, Math.max(6, line.height * 0.32)),
  };
}

/** 줄 끝으로 갈수록 낮게 쌓이도록 */
function capAt(pile: Pile, i: number): number {
  const n = pile.heights.length;
  const edge = Math.min(i, n - 1 - i) + 1;
  return pile.max * Math.min(1, edge / 5);
}

function surfaceAt(pile: Pile, relX: number): number {
  const i = Math.min(pile.heights.length - 1, Math.max(0, Math.floor(relX / BIN)));
  return pile.heights[i];
}

function depositSnow(pile: Pile, relX: number, amount: number) {
  const h = pile.heights;
  const c = Math.min(h.length - 1, Math.max(0, Math.floor(relX / BIN)));
  for (let d = -2; d <= 2; d++) {
    const i = c + d;
    if (i < 0 || i >= h.length) continue;
    h[i] = Math.min(capAt(pile, i), h[i] + amount * (1 - Math.abs(d) * 0.35));
  }
  // 가파른 봉우리를 옆으로 흘려 보내 둥글게 만든다
  for (let k = 0; k < 3; k++) {
    for (let i = Math.max(0, c - 6); i <= Math.min(h.length - 1, c + 6); i++) {
      for (const nb of [i - 1, i + 1]) {
        if (nb < 0 || nb >= h.length) continue;
        const diff = h[i] - h[nb];
        if (diff > 1.6) {
          const move = (diff - 1.6) / 2;
          h[i] -= move;
          h[nb] = Math.min(capAt(pile, nb), h[nb] + move);
        }
      }
    }
  }
}

function depositItem(season: Season, pile: Pile, relX: number, p: Particle, lineWidth: number) {
  const limit = Math.floor(lineWidth / (season === "summer" ? 9 : 6));
  const base = surfaceAt(pile, relX);
  if (season === "summer") {
    pile.items.push({ x: relX, lift: 0, rot: 0, size: rand(1.6, 3.2), color: "", });
  } else {
    pile.items.push({
      x: relX,
      lift: base + p.size * 0.25,
      rot: Math.PI / 2 + rand(-0.45, 0.45), // 눕힌 방향
      size: p.size * 0.9,
      color: p.color,
    });
    depositSnow(pile, relX, p.size * 0.28);
  }
  if (pile.items.length > limit) pile.items.shift();
}

function drawPiles(
  ctx: CanvasRenderingContext2D,
  season: Season,
  theme: Theme,
  lines: Line[],
  piles: Pile[],
  vh: number,
) {
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const pile = piles[li];
    if (!pile || line.top < -40 || line.top > vh + 40) continue;

    if (season === "winter") {
      const h = pile.heights;
      let any = false;
      for (let i = 0; i < h.length; i++) if (h[i] > 0.3) { any = true; break; }
      if (!any) continue;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(line.left, line.top);
      let px = line.left;
      let py = line.top - h[0];
      ctx.lineTo(px, py);
      for (let i = 1; i < h.length; i++) {
        const x = line.left + i * BIN + BIN / 2;
        const y = line.top - h[i];
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
      }
      ctx.lineTo(line.left + line.width, line.top);
      ctx.closePath();
      // 윤곽선 대신 그림자로 입체감을 준다 (라이트 배경에서도 눈으로 보이게)
      ctx.shadowColor = PILE_COLOR.snowShadow[theme];
      ctx.shadowBlur = theme === "light" ? 4 : 3;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = PILE_COLOR.snowFill[theme];
      ctx.fill();
      ctx.restore();
      continue;
    }

    for (const it of pile.items) {
      ctx.save();
      if (season === "summer") {
        const x = line.left + it.x;
        const y = line.top - it.size * 0.7;
        ctx.fillStyle = PILE_COLOR.drop[theme];
        ctx.beginPath();
        ctx.ellipse(x, y, it.size * 1.15, it.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.arc(x - it.size * 0.35, y - it.size * 0.35, Math.max(0.6, it.size * 0.28), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(line.left + it.x, line.top - it.lift);
        ctx.rotate(it.rot);
        ctx.scale(1, 0.6);
        ctx.fillStyle = it.color;
        if (season === "spring") drawPetal(ctx, it.size);
        else drawLeaf(ctx, it.size);
      }
      ctx.restore();
    }
  }
}

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

// 서버 렌더 스냅샷: 아무것도 그리지 않음 → 하이드레이션 후 실제 값으로 다시 그린다
const getServerActive = (): Season | "off" => "off";
const getServerChoice = (): SeasonChoice => "auto";
const getServerReduced = () => false;
const getServerToday = (): Season | null => null;

/**
 * 계절 파티클 (CLAUDE.md §5-5).
 * 봄 벚꽃잎 · 여름 비 · 가을 낙엽 · 겨울 눈이 떨어지고, [data-pile] 제목 글자 위에 쌓인다.
 * 오른쪽 아래 버튼으로 계절을 바꾸거나 끄고, 쌓인 것을 치운다.
 * reduced-motion·끄기에서는 그리지 않고, 숨겨진 탭에서는 멈춘다.
 */
export function SeasonalParticles() {
  const choice = useSyncExternalStore(subscribeSeasonChoice, readSeasonChoice, getServerChoice);
  const active = useSyncExternalStore(subscribeSeasonChoice, readActiveSeason, getServerActive);
  const reduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, getServerReduced);
  const season: Season | null = active === "off" || reduced ? null : active;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clearRequested = useRef(false);
  const [hasPile, setHasPile] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!season || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const range = document.createRange();
    let theme = readTheme();
    let w = 0;
    let h = 0;
    const particles: Particle[] = [];
    let splashes: Splash[] = [];
    let piles: Pile[] = [];
    let lineSignature = "";
    let pileNotified = false;
    /** 치운 직후 잠깐은 쌓이지 않게 해서 깨끗해진 글자를 보여 준다 */
    let settleBlockedUntil = 0;
    let raf = 0;
    let last = 0;
    let running = false;

    const notifyPile = (value: boolean) => {
      if (pileNotified === value) return;
      pileNotified = value;
      setHasPile(value);
    };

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

    /** 쌓인 것을 떨어지는 입자로 바꿔 흘려 보낸다 */
    const sweep = (lines: Line[]) => {
      let budget = 160;
      for (let li = 0; li < lines.length && budget > 0; li++) {
        const line = lines[li];
        const pile = piles[li];
        if (!pile) continue;
        if (season === "winter") {
          for (let i = 0; i < pile.heights.length && budget > 0; i += 2) {
            if (pile.heights[i] < 1) continue;
            const p = spawn(season, theme, w, h, false);
            p.x = line.left + i * BIN;
            p.y = line.top - pile.heights[i] * Math.random();
            p.vy = rand(1.2, 2.6);
            p.vx = rand(-0.6, 0.6);
            particles.push(p);
            budget--;
          }
        } else if (season === "summer") {
          for (const it of pile.items) {
            splashes.push({ x: line.left + it.x, y: line.top, vx: rand(-0.4, 0.4), vy: rand(0.5, 1.5), life: 1 });
          }
        } else {
          for (const it of pile.items) {
            if (budget-- <= 0) break;
            const p = spawn(season, theme, w, h, false);
            p.x = line.left + it.x;
            p.y = line.top - it.lift;
            p.color = it.color;
            p.size = it.size / 0.9;
            p.vy = rand(1.4, 2.6);
            particles.push(p);
          }
        }
      }
      piles = lines.map(newPile);
      notifyPile(false);
    };

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 16.667, 3) : 1;
      last = t;

      const lines = measureLines(range);
      // 줄 구성이 바뀌면(리사이즈·폰트 로드) 쌓인 것을 초기화
      const sig = lines.map((l) => Math.round(l.width)).join(",");
      if (sig !== lineSignature) {
        lineSignature = sig;
        piles = lines.map(newPile);
        notifyPile(false);
      }
      if (clearRequested.current) {
        clearRequested.current = false;
        sweep(lines);
        settleBlockedUntil = t + 3500;
      }

      ctx.clearRect(0, 0, w, h);
      const target = particleCount(season, w, h);
      const chance = SETTLE_CHANCE[season];

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const prevY = p.y;
        let alive = step(season, p, dt, t, w, h);

        if (alive) {
          for (let li = 0; li < lines.length; li++) {
            const line = lines[li];
            const relX = p.x - line.left;
            if (relX < 0 || relX > line.width) continue;
            const pile = piles[li];
            const surface = line.top - surfaceAt(pile, relX);
            if (t >= settleBlockedUntil && prevY < surface && p.y >= surface) {
              if (Math.random() < chance) {
                if (season === "winter") depositSnow(pile, relX, p.size * 0.95);
                else depositItem(season, pile, relX, p, line.width);
                if (season === "summer") {
                  for (let s = 0; s < 3; s++) {
                    splashes.push({ x: p.x, y: surface, vx: rand(-1.2, 1.2), vy: -rand(0.8, 1.8), life: 1 });
                  }
                }
                notifyPile(true);
                alive = false;
              }
              break;
            }
          }
        }

        if (!alive) {
          if (particles.length > target) particles.splice(i, 1);
          else particles[i] = spawn(season, theme, w, h, false);
          continue;
        }
        drawFalling(ctx, season, p, t);
      }

      drawPiles(ctx, season, theme, lines, piles, h);

      if (splashes.length) {
        ctx.save();
        ctx.fillStyle = PILE_COLOR.drop[theme];
        splashes = splashes.filter((s) => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 0.12 * dt;
          s.life -= 0.04 * dt;
          if (s.life <= 0) return false;
          ctx.globalAlpha = s.life;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 1.2, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
        ctx.restore();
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
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      stop();
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else globalThis.clearTimeout(idle);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasPile(false);
    };
  }, [season]);

  const clear = season && hasPile ? CLEAR_LABEL[season] : null;

  return (
    <>
      {season ? (
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-30 h-full w-full"
        />
      ) : null}
      <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
        {clear ? (
          <button
            type="button"
            onClick={() => {
              clearRequested.current = true;
            }}
            className={cn(floatingSurface, "h-touch gap-2 px-4 text-sm font-medium animate-in fade-in slide-in-from-bottom-2")}
          >
            <clear.icon className="size-4" aria-hidden />
            {clear.text}
          </button>
        ) : null}
        <SeasonMenu choice={choice} active={active} reduced={reduced} />
      </div>
    </>
  );
}

const floatingSurface =
  "inline-flex items-center justify-center rounded-full border border-border bg-popover/90 text-popover-foreground shadow-lg backdrop-blur-md transition-colors duration-fast ease-standard hover:bg-muted";

const CHOICE_ICON: Record<SeasonChoice, LucideIcon> = {
  auto: CalendarDays,
  spring: Flower2,
  summer: CloudRain,
  autumn: Leaf,
  winter: Snowflake,
  off: CircleSlash,
};

/** 계절 선택 메뉴 (자동 / 봄 / 여름 / 가을 / 겨울 / 끄기) */
function SeasonMenu({
  choice,
  active,
  reduced,
}: {
  choice: SeasonChoice;
  active: Season | "off";
  reduced: boolean;
}) {
  const TriggerIcon = active === "off" ? CircleSlash : CHOICE_ICON[active];
  const current =
    active === "off" ? "꺼짐" : `${SEASON_LABEL[active]}${choice === "auto" ? " (자동)" : ""}`;
  const today = useSyncExternalStore(subscribeNever, readTodaySeason, getServerToday);
  const autoLabel = today ? `자동 (오늘 기준 ${SEASON_LABEL[today]})` : "자동";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`계절 효과: ${current}. 바꾸기`}
        title={`계절 효과: ${current}`}
        className={cn(floatingSurface, "size-touch data-[state=open]:bg-muted")}
      >
        <TriggerIcon className="size-5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-56">
        <DropdownMenuLabel>계절 효과</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={choice}
          onValueChange={(value) => {
            if (isSeasonChoice(value)) storeSeasonChoice(value);
          }}
        >
          {(["auto", ...SEASONS, "off"] as const).map((value) => {
            const Icon = CHOICE_ICON[value];
            return (
              <DropdownMenuRadioItem key={value} value={value} className="min-h-11 gap-2.5 px-2.5">
                <Icon className="size-4 text-muted-foreground" aria-hidden />
                {value === "auto" ? autoLabel : value === "off" ? "끄기" : SEASON_LABEL[value]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
        {reduced ? (
          <p className="px-2.5 pt-1 pb-2 text-xs text-muted-foreground">
            기기의 ‘동작 줄이기’ 설정이 켜져 있어 효과가 보이지 않아요.
          </p>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
