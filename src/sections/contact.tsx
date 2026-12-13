import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Instagram, Mail, MapPin } from "lucide-react";
import { Section } from "@/components/layout/section";
import { LiquidGlassButton } from "@/components/ui/liquid-glass-button";
import { Toast } from "@/components/ui/toast";
import { profile } from "@/data/profile";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 3c.3 2.3 1.7 3.9 4 4.1v3.1c-1.5.1-2.9-.4-4-1.1v6.4c0 5.5-6.1 7.2-9.1 3.5-1.9-2.4-1.2-6.7 2.5-7.5.7-.2 1.4-.2 2-.1v3.3c-.9-.3-1.9-.1-2.4.7-.9 1.5.3 3.2 2 2.9 1.2-.2 1.9-1.1 1.9-2.4V3h3.1z" />
    </svg>
  );
}

const rowClass = "group flex items-center gap-4 rounded-2xl px-4 py-3.5";
const iconClass = "grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/[0.06]";

function RowText({ label, value }: { label: string; value: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="block truncate font-medium">{value}</span>
    </span>
  );
}

function LinkRow({ href, icon, label, value }: { href: string; icon: ReactNode; label: string; value: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={`${rowClass} transition-colors hover:bg-foreground/[0.05]`}>
      <span className={iconClass}>{icon}</span>
      <RowText label={label} value={value} />
      <ExternalLink className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
    </a>
  );
}

export function Contact() {
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    let message = "Email address copied";
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      message = `Couldn't copy. Email me at ${profile.email}`;
    }
    setToast(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setToast(null);
      setCopied(false);
    }, 2400);
  };

  return (
    <Section
      id="contact"
      title="Contact"
      description="Looking for a PKL placement in network and Linux infrastructure? Email is the quickest way to reach me."
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="break-all font-mono text-xl sm:text-3xl">{profile.email}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LiquidGlassButton onClick={copyEmail} size="lg" leftIcon={copied ? <Check /> : <Copy />}>
              {copied ? "Copied" : "Copy email"}
            </LiquidGlassButton>
            <LiquidGlassButton asChild variant="secondary" size="lg" leftIcon={<Mail />}>
              <a href={`mailto:${profile.email}`}>Send email</a>
            </LiquidGlassButton>
          </div>
        </div>

        <ul className="glass divide-y divide-border/60 rounded-[1.75rem] p-2">
          <li>
            <div className={rowClass}>
              <span className={iconClass}>
                <Mail className="size-5" aria-hidden />
              </span>
              <RowText label="Email" value={profile.email} />
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-foreground/[0.08] hover:text-foreground active:scale-90"
              >
                {copied ? <Check className="size-4 text-primary" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              </button>
            </div>
          </li>
          <li>
            <LinkRow href={profile.instagram.url} icon={<Instagram className="size-5" aria-hidden />} label="Instagram" value={profile.instagram.handle} />
          </li>
          <li>
            <LinkRow href={profile.tiktok.url} icon={<TikTokIcon className="size-5" />} label="TikTok" value={profile.tiktok.handle} />
          </li>
          <li>
            <div className={rowClass}>
              <span className={iconClass}>
                <MapPin className="size-5" aria-hidden />
              </span>
              <RowText label="Location" value={profile.location} />
            </div>
          </li>
        </ul>
      </div>
      <Toast message={toast} />
    </Section>
  );
}
