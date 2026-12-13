import * as React from "react";
import { ChevronDown } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

/* ==========================================================================
   Pattern DSL — describe a diagram in grid units (0…GRID-1), rasterize to dots
   ========================================================================== */

export const GRID = 41;
const LEVELS = 12; // brightness buckets: one fill() per bucket keeps the frame cheap
const TAU = Math.PI * 2;

export type DotShape =
  | { kind: "circle"; cx: number; cy: number; r: number; fill?: number; weight?: number }
  | { kind: "box"; x: number; y: number; w: number; h: number; fill?: number; weight?: number }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number; weight?: number; strength?: number }
  /** Angles in degrees, canvas orientation (-90 points up). */
  | { kind: "arc"; cx: number; cy: number; r: number; from: number; to: number; weight?: number; strength?: number };

export type DotPattern = readonly DotShape[];

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

function sdSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = clamp01(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function sdBox(px: number, py: number, x: number, y: number, w: number, h: number) {
  const qx = Math.abs(px - (x + w / 2)) - w / 2;
  const qy = Math.abs(py - (y + h / 2)) - h / 2;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
}

const strokeCoverage = (d: number, weight: number) => clamp01(1 - (Math.abs(d) - weight / 2) / 0.85);
const fillCoverage = (d: number) => clamp01(0.5 - d);

function sample(shape: DotShape, x: number, y: number): number {
  switch (shape.kind) {
    case "circle": {
      const d = Math.hypot(x - shape.cx, y - shape.cy) - shape.r;
      return shape.fill !== undefined ? fillCoverage(d) * shape.fill : strokeCoverage(d, shape.weight ?? 1.2);
    }
    case "box": {
      const d = sdBox(x, y, shape.x, shape.y, shape.w, shape.h);
      return shape.fill !== undefined ? fillCoverage(d) * shape.fill : strokeCoverage(d, shape.weight ?? 1.1);
    }
    case "line":
      return strokeCoverage(sdSegment(x, y, shape.x1, shape.y1, shape.x2, shape.y2), shape.weight ?? 1) * (shape.strength ?? 1);
    case "arc": {
      const a0 = (shape.from * Math.PI) / 180;
      const a1 = (shape.to * Math.PI) / 180;
      const delta = Math.atan2(Math.sin(Math.atan2(y - shape.cy, x - shape.cx) - (a0 + a1) / 2), Math.cos(Math.atan2(y - shape.cy, x - shape.cx) - (a0 + a1) / 2));
      const inside = Math.abs(delta) <= Math.abs(a1 - a0) / 2;
      const end = (a: number) => Math.hypot(x - (shape.cx + shape.r * Math.cos(a)), y - (shape.cy + shape.r * Math.sin(a)));
      const d = inside ? Math.hypot(x - shape.cx, y - shape.cy) - shape.r : Math.min(end(a0), end(a1));
      return strokeCoverage(d, shape.weight ?? 1.2) * (shape.strength ?? 1);
    }
  }
}

/** Rasterize a pattern into per-dot intensity (0…1), row-major, GRID × GRID. */
export function rasterize(pattern: DotPattern): Float32Array {
  const out = new Float32Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      let v = 0;
      for (const shape of pattern) v = Math.max(v, sample(shape, x, y));
      out[y * GRID + x] = v;
    }
  }
  return out;
}

export interface TerminalLine {
  kind: "cmd" | "out";
  text: string;
  /** Shell prompt for `cmd` lines. Defaults to "$". */
  prompt?: string;
}

export interface DotFeature {
  id: string;
  title: string;
  description: string;
  pattern: DotPattern;
  /** Up to 7 lines of terminal output shown under the dots. */
  preview: readonly TerminalLine[];
}

/* ==========================================================================
   Palette — read from CSS tokens so it follows light/dark automatically
   ========================================================================== */

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

function readToken(styles: CSSStyleDeclaration, name: string): [number, number, number] {
  const [h, s, l] = styles.getPropertyValue(name).trim().split(/[\s/]+/).map(parseFloat);
  return hslToRgb(h || 0, (s || 0) / 100, (l || 0) / 100);
}

/** `LEVELS` rgba strings: quiet foreground at level 0 → full crimson at the top. */
function readPalette(): string[] {
  const styles = getComputedStyle(document.documentElement);
  const fg = readToken(styles, "--foreground");
  const hot = readToken(styles, "--primary");
  return Array.from({ length: LEVELS }, (_, i) => {
    const t = i / (LEVELS - 1);
    const k = t * t * (3 - 2 * t);
    const [r, g, b] = fg.map((v, j) => Math.round(v + (hot[j] - v) * k));
    return `rgba(${r},${g},${b},${(0.16 + 0.84 * t).toFixed(3)})`;
  });
}

/* ==========================================================================
   Canvas stage: dots, repulsion, ripple, tilt (one rAF loop, no React re-renders)
   ========================================================================== */

interface Ripple {
  x: number;
  y: number;
  t: number;
}

function TerminalPreview({ lines }: { lines: readonly TerminalLine[] }) {
  const last = lines.length - 1;
  return (
    <div className="mt-3 h-[10.25rem] overflow-hidden rounded-[1.1rem] bg-foreground/[0.05] px-4 py-3 font-mono text-xs leading-5 ring-1 ring-inset ring-border/60 animate-in fade-in-0 duration-300 motion-reduce:animate-none">
      {lines.map((line, i) => (
        <div key={i} className={cn("truncate whitespace-pre", line.kind === "out" && "text-muted-foreground")}>
          {line.kind === "cmd" && <span className="mr-2 text-primary">{line.prompt ?? "$"}</span>}
          {line.text}
          {i === last && line.kind === "cmd" && (
            <span aria-hidden className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-primary animate-caret-blink motion-reduce:animate-none" />
          )}
        </div>
      ))}
    </div>
  );
}

interface StageProps {
  target: Float32Array;
  lines: readonly TerminalLine[];
  previewKey: string;
  reducedMotion: boolean;
}

const SPRING = 90;
const DAMPING = 11;

function DotMatrixStage({ target, lines, previewKey, reducedMotion }: StageProps) {
  const { theme } = useTheme();
  const cardRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const targetRef = React.useRef(target);
  const paletteRef = React.useRef<string[]>([]);
  const pointer = React.useRef({ x: 0, y: 0, nx: 0.5, ny: 0.5, active: false });
  const ripples = React.useRef<Ripple[]>([]);

  React.useEffect(() => {
    targetRef.current = target;
  }, [target]);

  React.useEffect(() => {
    paletteRef.current = readPalette();
  }, [theme]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !card || !ctx) return;

    const N = GRID * GRID;
    const val = new Float32Array(N);
    const ox = new Float32Array(N);
    const oy = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const pr = new Float32Array(N);
    const level = new Uint8Array(N);
    const tilt = { x: 0, y: 0 };

    let size = 0;
    let cell = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth; // layout size: unaffected by the card's 3D tilt
      canvas.width = Math.round(size * dpr);
      canvas.height = canvas.width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = size / GRID;
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const palette = paletteRef.current;
      if (palette.length < LEVELS || size === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const t = now / 1000;
      const goal = targetRef.current;
      const ptr = pointer.current;
      const reach = cell * 6;
      const reach2 = reach * reach;
      const morph = reducedMotion ? 1 : 1 - Math.exp(-dt * 8);

      const live = ripples.current;
      for (let i = live.length - 1; i >= 0; i--) if (t - live[i].t > 2.4) live.splice(i, 1);

      ctx.clearRect(0, 0, size, size);

      for (let gy = 0; gy < GRID; gy++) {
        for (let gx = 0; gx < GRID; gx++) {
          const i = gy * GRID + gx;
          const rx = (gx + 0.5) * cell;
          const ry = (gy + 0.5) * cell;
          val[i] += (goal[i] - val[i]) * morph;

          if (!reducedMotion) {
            // spring back to rest, pushed away from the cursor
            let ax = -SPRING * ox[i] - DAMPING * vx[i];
            let ay = -SPRING * oy[i] - DAMPING * vy[i];
            if (ptr.active) {
              const dx = rx - ptr.x;
              const dy = ry - ptr.y;
              const d2 = dx * dx + dy * dy;
              if (d2 < reach2 && d2 > 0.01) {
                const d = Math.sqrt(d2);
                const f = 1 - d / reach;
                const push = f * f * cell * 320;
                ax += (dx / d) * push;
                ay += (dy / d) * push;
              }
            }
            vx[i] += ax * dt;
            vy[i] += ay * dt;
            ox[i] += vx[i] * dt;
            oy[i] += vy[i] * dt;
          }

          let x = rx + ox[i];
          let y = ry + oy[i];
          let v = val[i];
          let glow = 0;
          let grow = 0;

          if (!reducedMotion) {
            for (const rp of live) {
              const age = t - rp.t;
              const dx = rx - rp.x;
              const dy = ry - rp.y;
              const dist = Math.hypot(dx, dy);
              const u = (dist - age * cell * 20) / (cell * 3);
              const wave = Math.exp(-u * u) * Math.exp(-age * 1.6);
              if (wave > 0.01) {
                const push = (wave * cell * 1.3) / (dist || 1);
                x += dx * push;
                y += dy * push;
                glow += wave;
                grow += wave * cell * 0.18;
              }
            }
            if (v > 0.05) v *= 1 + 0.07 * Math.sin(t * 1.8 + (gx + gy) * 0.4);
          }

          const lit = clamp01(v + glow * 0.8);
          px[i] = x;
          py[i] = y;
          pr[i] = cell * (0.13 + 0.27 * lit) + grow;
          level[i] = Math.round(lit * (LEVELS - 1));
        }
      }

      for (let b = 0; b < LEVELS; b++) {
        ctx.fillStyle = palette[b];
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (level[i] !== b) continue;
          ctx.moveTo(px[i] + pr[i], py[i]);
          ctx.arc(px[i], py[i], pr[i], 0, TAU);
        }
        ctx.fill();
      }

      if (!reducedMotion) {
        const k = 1 - Math.exp(-dt * 8);
        tilt.x += ((ptr.active ? ptr.nx - 0.5 : 0) - tilt.x) * k;
        tilt.y += ((ptr.active ? ptr.ny - 0.5 : 0) - tilt.y) * k;
        card.style.transform = `perspective(1100px) rotateX(${(-tilt.y * 10).toFixed(2)}deg) rotateY(${(tilt.x * 12).toFixed(2)}deg)`;
        card.style.setProperty("--gx", `${((0.5 + tilt.x) * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${((0.5 + tilt.y) * 100).toFixed(1)}%`);
      }

      raf = requestAnimationFrame(frame);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    visibility.observe(canvas);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, [reducedMotion]);

  const track = (event: React.PointerEvent<HTMLCanvasElement>) => {
    // offsetX/Y are in the canvas's own (untilted) coordinate space
    const { offsetX, offsetY } = event.nativeEvent;
    const size = event.currentTarget.clientWidth || 1;
    const p = pointer.current;
    p.x = offsetX;
    p.y = offsetY;
    p.nx = clamp01(offsetX / size);
    p.ny = clamp01(offsetY / size);
    p.active = true;
  };

  const ripple = (event: React.PointerEvent<HTMLCanvasElement>) => {
    track(event);
    if (reducedMotion) return;
    const list = ripples.current;
    list.push({ x: pointer.current.x, y: pointer.current.y, t: performance.now() / 1000 });
    if (list.length > 5) list.shift();
  };

  return (
    <div className="group/stage mx-auto w-full max-w-[34rem]">
      <div ref={cardRef} className="glass-strong relative rounded-[2rem] p-3 will-change-transform sm:p-4">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block aspect-square w-full touch-pan-y rounded-[1.4rem]"
          onPointerMove={track}
          onPointerDown={ripple}
          onPointerLeave={() => {
            pointer.current.active = false;
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/stage:opacity-100"
          style={{ background: "radial-gradient(22rem circle at var(--gx, 50%) var(--gy, 50%), hsl(var(--glass-sheen)), transparent 60%)" }}
        />
        <TerminalPreview key={previewKey} lines={lines} />
      </div>
    </div>
  );
}

/* ==========================================================================
   Accordion
   ========================================================================== */

export interface DotMatrixFeatureAccordionProps {
  features: readonly DotFeature[];
  /** Time each feature stays open before advancing. */
  intervalMs?: number;
  /** Auto-advance. Always off when the user prefers reduced motion. */
  autoPlay?: boolean;
  defaultIndex?: number;
  onIndexChange?: (index: number, feature: DotFeature) => void;
  className?: string;
}

export function DotMatrixFeatureAccordion({
  features,
  intervalMs = 6000,
  autoPlay = true,
  defaultIndex = 0,
  onIndexChange,
  className,
}: DotMatrixFeatureAccordionProps) {
  const count = features.length;
  const reduced = useReducedMotion();
  const uid = React.useId();
  const [active, setActive] = React.useState(() => Math.min(Math.max(defaultIndex, 0), Math.max(count - 1, 0)));
  const [paused, setPaused] = React.useState(false);

  const hold = React.useRef({ hover: false, focus: false });
  const pausedRef = React.useRef(false);
  const barRef = React.useRef<HTMLDivElement>(null);
  const triggers = React.useRef<(HTMLButtonElement | null)[]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);

  const targets = React.useMemo(() => features.map((f) => rasterize(f.pattern)), [features]);
  const autoEnabled = autoPlay && !reduced && count > 1;

  const select = React.useCallback(
    (index: number) => {
      setActive(index);
      onIndexChange?.(index, features[index]);
    },
    [features, onIndexChange],
  );

  const syncPause = () => {
    const next = hold.current.hover || hold.current.focus;
    pausedRef.current = next;
    setPaused(next);
  };

  // Auto-advance: progress is written straight to the bar, so no per-frame re-render.
  React.useEffect(() => {
    const bar = barRef.current;
    if (bar) bar.style.transform = "scaleX(0)";
    if (!autoEnabled) return;

    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!pausedRef.current && !document.hidden) {
        elapsed += dt;
        const progress = Math.min(elapsed / intervalMs, 1);
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
        if (progress >= 1) {
          select((active + 1) % count);
          return; // effect restarts for the new active item
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, autoEnabled, count, intervalMs, select]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: (active + 1) % count,
      ArrowUp: (active - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    triggers.current[next]?.focus();
  };

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      data-paused={paused}
      onPointerEnter={() => {
        hold.current.hover = true;
        syncPause();
      }}
      onPointerLeave={() => {
        hold.current.hover = false;
        syncPause();
      }}
      onFocus={(event) => {
        // keyboard focus only, so a mouse click doesn't freeze auto-advance indefinitely
        if (event.target.matches(":focus-visible")) {
          hold.current.focus = true;
          syncPause();
        }
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          hold.current.focus = false;
          syncPause();
        }
      }}
      className={cn("group/acc grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14", className)}
    >
      <div className="flex flex-col gap-2" onKeyDown={onKeyDown}>
        {features.map((feature, i) => {
          const open = i === active;
          const triggerId = `${uid}-trigger-${i}`;
          const panelId = `${uid}-panel-${i}`;
          return (
            <div
              key={feature.id}
              className={cn(
                "rounded-[1.4rem] border transition-colors duration-300",
                open ? "glass" : "border-transparent hover:bg-foreground/[0.04]",
              )}
            >
              <h3 className="text-base">
                <button
                  ref={(el) => {
                    triggers.current[i] = el;
                  }}
                  id={triggerId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => select(i)}
                  className="flex w-full items-center justify-between gap-4 rounded-[inherit] px-5 py-4 text-left"
                >
                  <span className={cn("transition-colors duration-300", open ? "text-foreground" : "text-muted-foreground")}>
                    {feature.title}
                  </span>
                  <ChevronDown
                    className={cn("size-4 shrink-0 transition-transform duration-300", open ? "rotate-180 text-primary" : "text-muted-foreground")}
                    aria-hidden
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={cn(
                  "grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none",
                  open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                  {open && autoEnabled && (
                    <div className="mx-5 mb-4 h-[3px] overflow-hidden rounded-full bg-foreground/10">
                      <div
                        ref={barRef}
                        className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-accent to-primary transition-opacity duration-300 group-data-[paused=true]/acc:opacity-50"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="order-first lg:order-none">
        <DotMatrixStage
          target={targets[active]}
          lines={features[active].preview}
          previewKey={features[active].id}
          reducedMotion={reduced}
        />
      </div>
    </div>
  );
}
