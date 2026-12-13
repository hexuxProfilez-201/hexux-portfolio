import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { LiquidGlassButton } from "@/components/ui/liquid-glass-button";
import { cn } from "@/lib/utils";

interface LiquidGlassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** Radix handles focus trap, Escape, scroll lock and aria; this only supplies the liquid-glass skin. */
export function LiquidGlassDialog({ open, onOpenChange, title, description, children, className }: LiquidGlassDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink-950/45 p-3 backdrop-blur-md animate-in fade-in-0 duration-300 motion-reduce:animate-none dark:bg-black/60 sm:p-6">
          <Dialog.Content
            className={cn(
              "glass-strong relative w-full max-w-3xl rounded-[2rem] p-5 outline-none animate-in fade-in-0 zoom-in-95 duration-300 motion-reduce:animate-none dark:bg-card/75 sm:p-7",
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Dialog.Title className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">{title}</Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">{description}</Dialog.Description>
                )}
              </div>
              <Dialog.Close asChild>
                <LiquidGlassButton variant="secondary" size="icon" aria-label="Close" className="size-10 shrink-0">
                  <X />
                </LiquidGlassButton>
              </Dialog.Close>
            </div>
            <div className="mt-6">{children}</div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
