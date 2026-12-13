import { useEffect, useState } from "react";
import { Mail, Terminal } from "lucide-react";
import { LiquidGlassButton } from "@/components/ui/liquid-glass-button";
import { profile, stackTags } from "@/data/profile";

/** The "uptime" counts from the start of the school year (July 2025), when the TKJ program began. */
const UPTIME_FROM = { year: 2025, monthIndex: 6 } as const;

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function uptime(now: Date) {
  const months = Math.max(0, (now.getFullYear() - UPTIME_FROM.year) * 12 + now.getMonth() - UPTIME_FROM.monthIndex);
  const years = Math.floor(months / 12);
  return [years ? `${years} yr` : "", `${months % 12} mo`].filter(Boolean).join(", ");
}

function Prompt() {
  return (
    <>
      <span className="text-primary">debian@trixie</span>
      <span className="text-muted-foreground">:~$</span>{" "}
    </>
  );
}

function StatusTerminal() {
  const now = useNow();
  return (
    <div className="glass-strong rounded-[1.75rem] p-1.5">
      <div className="rounded-[1.4rem] bg-foreground/[0.04] p-5 font-mono text-[13px] leading-6 sm:text-sm">
        <div className="mb-4 flex items-center gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-foreground/20" />
          <span className="size-2.5 rounded-full bg-foreground/20" />
          <span className="size-2.5 rounded-full bg-primary/70" />
          <span className="ml-2 text-xs text-muted-foreground">debian@trixie: ~</span>
        </div>
        <p>
          <Prompt />
          uptime
        </p>
        <p className="break-words text-muted-foreground">
          {clock.format(now)} up {uptime(now)}, 1 user, load average: 0.00, 0.01, 0.00
        </p>
        <p className="mt-3">
          <Prompt />
          systemctl --failed
        </p>
        <p className="text-muted-foreground">0 loaded units listed.</p>
        <p className="mt-3">
          <Prompt />
          <span aria-hidden className="inline-block h-4 w-2 translate-y-0.5 bg-primary animate-caret-blink motion-reduce:animate-none" />
        </p>
      </div>
      <ul className="flex flex-wrap gap-2 p-4" aria-label="Core stack">
        {stackTags.map((tag) => (
          <li key={tag} className="rounded-pill bg-foreground/[0.06] px-3 py-1 font-mono text-xs text-muted-foreground">
            {tag}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="flex min-h-[100svh] items-center py-28 md:py-32">
      <div className="container grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div>
          <p className="glass inline-flex items-start gap-2.5 rounded-2xl px-4 py-2.5 font-mono text-xs leading-5 sm:rounded-pill">
            <span className="relative mt-1.5 flex size-2 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            OPEN FOR PKL / INTERNSHIP · NETWORK &amp; LINUX INFRASTRUCTURE
          </p>

          <h1 className="mt-6 text-balance">
            {profile.name}{" "}
            <span className="block font-mono text-[0.42em] font-medium tracking-normal text-primary sm:inline sm:align-middle">
              ({profile.handle})
            </span>
          </h1>

          <p className="mt-6 max-w-[56ch] text-pretty text-lg leading-relaxed text-muted-foreground">
            Vocational High School Student in{" "}
            <strong className="font-semibold text-foreground">Teknik Komputer dan Jaringan (TKJ)</strong> at{" "}
            <strong className="font-semibold text-foreground">{profile.school}</strong> ({profile.period}) — focused on
            Linux Server Administration, Core Networking, and Practical Infrastructure Labs.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <LiquidGlassButton asChild size="lg" leftIcon={<Terminal />}>
              <a href="#labs">Inspect Lab Stack</a>
            </LiquidGlassButton>
            <LiquidGlassButton asChild variant="secondary" size="lg" leftIcon={<Mail />}>
              <a href={`mailto:${profile.email}`}>Contact / Email</a>
            </LiquidGlassButton>
          </div>
        </div>

        <StatusTerminal />
      </div>
    </section>
  );
}
