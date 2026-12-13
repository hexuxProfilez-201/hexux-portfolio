import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/layout/section";
import { LiquidGlassDialog } from "@/components/ui/liquid-glass-dialog";
import { credentialKindLabel, credentials, type Credential } from "@/data/credentials";

const kindWithPeriod = (c: Credential) => [credentialKindLabel[c.kind], c.period].filter(Boolean).join(", ");

function CredentialPreview({ credential }: { credential: Credential }) {
  const { image, title, issuer, period, icon: Icon, kind } = credential;
  return (
    <figure className="m-0">
      <div className="relative aspect-[1.414/1] overflow-hidden rounded-2xl bg-ink-50 text-ink-900 shadow-[inset_0_0_0_1px_hsl(240_6%_80%),0_18px_40px_-20px_hsl(0_0%_0%/0.5)]">
        {image ? (
          <img src={image} alt={`${title} certificate`} className="size-full object-contain" />
        ) : (
          <div className="absolute inset-3 flex flex-col items-center justify-center gap-2 rounded-xl border border-ink-300 px-6 text-center">
            <span aria-hidden className="absolute inset-x-10 top-0 h-0.5 rounded-full bg-gradient-to-r from-accent to-primary" />
            <Icon className="size-6 text-crimson" aria-hidden />
            <p className="text-xs text-ink-500">{kind === "leadership" ? "Role record" : "Certificate"}</p>
            <p className="text-balance text-base font-semibold leading-snug sm:text-lg">{title}</p>
            <p className="text-xs text-ink-600">{issuer}</p>
            {period && <p className="font-mono text-xs text-ink-500">{period}</p>}
          </div>
        )}
      </div>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">Preview frame</figcaption>
    </figure>
  );
}

export function Certifications() {
  const [selected, setSelected] = useState<Credential | null>(null);
  const [open, setOpen] = useState(false);

  const show = (credential: Credential) => {
    setSelected(credential);
    setOpen(true);
  };

  return (
    <Section
      id="certifications"
      title="Certifications, training and leadership"
      description="Network and cloud study tracks, youth leadership training, and the roles I hold at school. Select a card for details."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map((credential) => {
          const Icon = credential.icon;
          return (
            <li key={credential.id}>
              <button
                type="button"
                onClick={() => show(credential)}
                className="glass glass-interactive group flex h-full w-full flex-col rounded-[1.75rem] p-6 text-left"
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="rounded-pill bg-foreground/[0.06] px-2.5 py-1 text-xs text-muted-foreground">
                    {kindWithPeriod(credential)}
                  </span>
                </span>
                <span className="mt-5 text-lg font-medium leading-snug tracking-tight">{credential.title}</span>
                <span className="mt-1 text-sm text-muted-foreground">{credential.issuer}</span>
                <span className="mt-3 text-sm leading-relaxed">{credential.summary}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-primary">
                  View details
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {selected && (
        <LiquidGlassDialog open={open} onOpenChange={setOpen} title={selected.title} description={selected.issuer}>
          <div className="grid gap-6 md:grid-cols-[1.15fr_1fr]">
            <CredentialPreview credential={selected} />
            <div className="flex flex-col gap-4">
              <p className="w-fit rounded-pill bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {kindWithPeriod(selected)}
              </p>
              <p className="leading-relaxed">{selected.summary}</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {selected.highlights.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              {selected.role && (
                <p className="mt-auto text-sm">
                  <span className="text-muted-foreground">Role: </span>
                  {selected.role}
                </p>
              )}
            </div>
          </div>
        </LiquidGlassDialog>
      )}
    </Section>
  );
}
