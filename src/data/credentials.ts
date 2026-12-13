import { Award, Cloud, Flag, GraduationCap, Megaphone, Users, type LucideIcon } from "lucide-react";

export type CredentialKind = "certification" | "training" | "webinar" | "leadership";

export const credentialKindLabel: Record<CredentialKind, string> = {
  certification: "Certification track",
  training: "Training",
  webinar: "Webinar",
  leadership: "Leadership",
};

export interface Credential {
  id: string;
  kind: CredentialKind;
  title: string;
  issuer: string;
  period?: string;
  role?: string;
  summary: string;
  highlights: readonly string[];
  icon: LucideIcon;
  /** Optional scan under /public/certs, e.g. "/certs/mtcna.webp". Without it the preview frame is typeset from the fields above. */
  image?: string;
}

export const credentials: readonly Credential[] = [
  {
    id: "mtcna",
    kind: "certification",
    title: "MikroTik Certified Network Associate (MTCNA)",
    issuer: "MikroTik",
    summary: "Certification preparation with WinBox routing and firewall labs.",
    highlights: ["RouterOS configuration through WinBox", "Routing", "Firewall rules"],
    icon: Award,
  },
  {
    id: "aws-cloud-foundations",
    kind: "certification",
    title: "AWS Cloud Foundations",
    issuer: "Amazon Web Services",
    summary: "Cloud architecture and core infrastructure study track.",
    highlights: ["Cloud architecture fundamentals", "Core infrastructure services"],
    icon: Cloud,
  },
  {
    id: "plan-kemenpora",
    kind: "training",
    title: "Plan Indonesia & Kemenpora Training",
    issuer: "Plan Indonesia and Kemenpora",
    period: "2026",
    summary: "Training certificates in youth leadership and capacity building.",
    highlights: ["Youth leadership", "Capacity building"],
    icon: Users,
  },
  {
    id: "pik-r-seraya",
    kind: "webinar",
    title: "PIK-R Seraya Webinar",
    issuer: "Universitas YARSI",
    period: "2025",
    role: "Participant",
    summary: "Participant in the PIK-R Seraya webinar hosted by Universitas YARSI.",
    highlights: ["Participant certificate"],
    icon: GraduationCap,
  },
  {
    id: "class-president",
    kind: "leadership",
    title: "Class President (Ketua Kelas)",
    issuer: "XI TKJ 2, SMKN 54 Jakarta",
    role: "Class President",
    summary: "Class president of XI TKJ 2 at SMKN 54 Jakarta.",
    highlights: ["Class representation"],
    icon: Flag,
  },
  {
    id: "voiceup54",
    kind: "leadership",
    title: "Member of VoiceUp54",
    issuer: "Anti-bullying organization",
    role: "Member",
    summary: "Member of VoiceUp54, an organization working against bullying.",
    highlights: ["Anti-bullying advocacy"],
    icon: Megaphone,
  },
];
