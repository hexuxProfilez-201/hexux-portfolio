import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  /** Must match a NAV_ITEMS id so the navbar can scroll to and track it. */
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, description, children, className }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-20 md:py-28", className)}>
      <div className="container">
        <header className="mb-10 max-w-2xl md:mb-14">
          <h2 id={`${id}-title`} className="text-balance">
            {title}
          </h2>
          {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
