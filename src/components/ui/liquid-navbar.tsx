import * as React from "react";
import { Award, FolderGit2, Home, Mail, Moon, Sun, Terminal, type LucideIcon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export interface NavItem {
  /** Matches the id of the section element it scrolls to. */
  id: string;
  label: string;
  /** Mobile tab label; falls back to `label`. */
  shortLabel?: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "labs", label: "Labs & Skills", shortLabel: "Labs", icon: Terminal },
  { id: "certifications", label: "Certifications", shortLabel: "Certs", icon: Award },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "contact", label: "Contact", icon: Mail },
];

export interface LiquidNavbarProps {
  items?: readonly NavItem[];
  /** Controlled active id. When omitted, the active item follows scroll position. */
  activeId?: string;
  onNavigate?: (id: string) => void;
  className?: string;
}

/* ----------------------------- scroll spy ----------------------------- */

function useScrollSpy(ids: readonly string[], enabled: boolean) {
  const [current, setCurrent] = React.useState(ids[0] ?? "");
  const lockUntil = React.useRef(0);
  const key = ids.join("|");

  React.useEffect(() => {
    if (!enabled) return;
    const targets = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockUntil.current) return;
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }, // a section is active while it crosses mid-viewport
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  /** Select immediately on click and ignore the spy while the smooth scroll passes other sections. */
  const select = React.useCallback((id: string) => {
    lockUntil.current = performance.now() + 800;
    setCurrent(id);
  }, []);

  return [current, select] as const;
}

/* ----------------------------- theme switch ----------------------------- */

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors duration-300 hover:bg-foreground/[0.08] hover:text-foreground active:scale-90",
        className,
      )}
    >
      <Sun className="absolute size-[18px] rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0" aria-hidden />
      <Moon className="absolute size-[18px] rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100" aria-hidden />
    </button>
  );
}

/* ----------------------------- desktop pill ----------------------------- */

interface Rect {
  left: number;
  width: number;
}

interface BarProps {
  items: readonly NavItem[];
  activeIndex: number;
  onItemClick: (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem, index: number) => void;
  className?: string;
}

const LIQUID_EASE = "ease-[cubic-bezier(0.34,1.45,0.5,1)]"; // slight overshoot reads as liquid

function DesktopPill({ items, activeIndex, onItemClick, className }: BarProps) {
  const listRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const [rects, setRects] = React.useState<Rect[]>([]);
  const [ready, setReady] = React.useState(false);
  const [hover, setHover] = React.useState({ index: 0, on: false });

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () =>
      setRects(itemRefs.current.map((el) => (el ? { left: el.offsetLeft, width: el.offsetWidth } : { left: 0, width: 0 })));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure);
    const raf = requestAnimationFrame(() => setReady(true)); // enable transitions after first paint
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [items]);

  const active = rects[activeIndex];
  const hovered = rects[hover.index];
  const showHover = hover.on && hover.index !== activeIndex && hovered;

  return (
    <nav aria-label="Primary" className={cn("fixed left-1/2 top-5 z-50 hidden -translate-x-1/2 md:block", className)}>
      <div
        ref={listRef}
        onPointerLeave={() => setHover((h) => ({ ...h, on: false }))}
        className="glass-refract relative flex items-center gap-1 rounded-pill p-1.5"
      >
        {/* hover trail */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-1.5 left-0 rounded-pill bg-foreground/[0.08] opacity-0",
            ready && `transition-[transform,width,opacity] duration-300 ease-out`,
            showHover && "opacity-100",
          )}
          style={hovered ? { width: hovered.width, transform: `translateX(${hovered.left}px)` } : undefined}
        />
        {/* active pill */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-1.5 left-0 rounded-pill bg-gradient-to-b from-primary to-accent opacity-0",
            "shadow-[inset_0_1px_0_hsl(0_0%_100%/0.5),inset_0_-1px_0_hsl(0_0%_0%/0.2),0_6px_18px_-6px_hsl(var(--crimson)/0.7)]",
            ready && `transition-[transform,width,opacity] duration-500 motion-reduce:transition-none ${LIQUID_EASE}`,
          )}
          style={active ? { width: active.width, transform: `translateX(${active.left}px)`, opacity: 1 } : undefined}
        />

        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => onItemClick(event, item, index)}
              onPointerEnter={() => setHover({ index, on: true })}
              onFocus={() => setHover({ index, on: true })}
              onBlur={() => setHover((h) => ({ ...h, on: false }))}
              className={cn(
                "relative z-10 rounded-pill px-4 py-2 text-sm font-medium transition-colors duration-300",
                isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </a>
          );
        })}

        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <ThemeSwitcher />
      </div>
    </nav>
  );
}

/* ----------------------------- mobile tab bar ----------------------------- */

function MobileTabBar({ items, activeIndex, onItemClick, className }: BarProps) {
  const count = items.length;
  return (
    <>
      <div
        className={cn(
          "glass fixed right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 rounded-full md:hidden",
          className,
        )}
      >
        <ThemeSwitcher className="size-11" />
      </div>

      <nav
        aria-label="Primary"
        className={cn("fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 md:hidden", className)}
      >
        <ul
          className="glass-refract relative grid rounded-[1.75rem] p-1.5"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-y-1.5 left-1.5 rounded-[1.35rem] bg-primary/15 ring-1 ring-inset ring-primary/35",
              "shadow-[inset_0_1px_0_hsl(0_0%_100%/0.35)] transition-transform duration-500 motion-reduce:transition-none",
              LIQUID_EASE,
            )}
            style={{ width: `calc((100% - 0.75rem) / ${count})`, transform: `translateX(${activeIndex * 100}%)` }}
          />
          {items.map((item, index) => {
            const Icon = item.icon;
            const isActive = index === activeIndex;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => onItemClick(event, item, index)}
                  className={cn(
                    "relative z-10 flex flex-col items-center gap-0.5 rounded-[1.35rem] py-2 text-[11px] font-medium transition-colors duration-300 active:scale-95",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon
                    className={cn("size-5 transition-transform duration-500", isActive && "-translate-y-px scale-110")}
                    aria-hidden
                  />
                  <span>{item.shortLabel ?? item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/* ----------------------------- public component ----------------------------- */

/**
 * Floating glass pill on md+ and a bottom tab bar below 768px.
 * Pages need `pb-28` on small screens so the tab bar never covers content.
 */
export function LiquidNavbar({ items = NAV_ITEMS, activeId, onNavigate, className }: LiquidNavbarProps) {
  const ids = React.useMemo(() => items.map((item) => item.id), [items]);
  const [spyId, select] = useScrollSpy(ids, activeId === undefined);
  const currentId = activeId ?? spyId;
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === currentId));

  const handleItemClick = React.useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem, index: number) => {
      select(item.id);
      onNavigate?.(item.id);
      if (index === 0 && !document.getElementById(item.id)) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [onNavigate, select],
  );

  return (
    <>
      <DesktopPill items={items} activeIndex={activeIndex} onItemClick={handleItemClick} className={className} />
      <MobileTabBar items={items} activeIndex={activeIndex} onItemClick={handleItemClick} className={className} />
    </>
  );
}
