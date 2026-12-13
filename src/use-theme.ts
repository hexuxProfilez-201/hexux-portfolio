import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

/** Must match the key read by the no-flash script in index.html. */
export const THEME_STORAGE_KEY = "hexux-theme";

const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme => (root().classList.contains("dark") ? "dark" : "light");
const getServerSnapshot = (): Theme => "dark";

export function applyTheme(theme: Theme) {
  root().classList.remove("light", "dark");
  root().classList.add(theme);
  root().style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage unavailable (private mode); theme still applies for this session */
  }
}

/**
 * The <html> class is the single source of truth, so every consumer
 * (desktop switcher, mobile switcher, canvas palette) stays in sync without a provider.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const toggle = useCallback(() => applyTheme(getSnapshot() === "dark" ? "light" : "dark"), []);
  return { theme, setTheme: applyTheme, toggle } as const;
}
