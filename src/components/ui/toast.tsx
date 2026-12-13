import { Check } from "lucide-react";

/** Always mounted so screen readers announce changes; the pill only renders while `message` is set. */
export function Toast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[70] flex justify-center px-4 md:bottom-8"
    >
      {message && (
        <div className="glass-strong flex items-center gap-2.5 rounded-pill py-2.5 pl-3 pr-5 text-sm font-medium animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
          <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3.5" aria-hidden />
          </span>
          {message}
        </div>
      )}
    </div>
  );
}
