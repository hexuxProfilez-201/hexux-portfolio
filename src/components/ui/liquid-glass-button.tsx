import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Layers (back → front): glass surface (.glass / .glass-crimson from index.css)
 * → cursor-following light (::after) → top specular cap (::before) → content.
 * Pseudo-elements sit at z -10 inside the button's own stacking context (.glass sets isolation).
 */
export const liquidGlassButtonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-pill font-medium",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-[1.1em] [&_svg]:shrink-0",
    // specular cap
    "before:pointer-events-none before:absolute before:inset-x-[10%] before:top-px before:-z-10 before:h-[48%] before:rounded-[inherit] before:bg-gradient-to-b before:from-white/50 before:to-transparent",
    // pointer light
    "after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:opacity-0 after:transition-opacity after:duration-300 hover:after:opacity-100",
    "after:bg-[radial-gradient(6rem_circle_at_var(--mx,50%)_var(--my,0%),hsl(0_0%_100%/0.38),transparent_70%)]",
    "active:duration-100 motion-reduce:transition-none motion-reduce:hover:transform-none",
  ],
  {
    variants: {
      variant: {
        primary: "glass-crimson glass-interactive",
        secondary: "glass glass-interactive text-foreground dark:before:from-white/20",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-[0.95rem]",
        lg: "h-14 px-8 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface LiquidGlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof liquidGlassButtonVariants> {
  /** Render the child element (e.g. <a>) with button styling instead of a <button>. */
  asChild?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const LiquidGlassButton = React.forwardRef<HTMLButtonElement, LiquidGlassButtonProps>(
  (
    { className, variant, size, asChild = false, leftIcon, rightIcon, children, onPointerMove, type, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(event);
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        className={cn(liquidGlassButtonVariants({ variant, size }), className)}
        onPointerMove={handlePointerMove}
        {...props}
      >
        {leftIcon}
        <Slottable>{children}</Slottable>
        {rightIcon}
      </Comp>
    );
  },
);
LiquidGlassButton.displayName = "LiquidGlassButton";
