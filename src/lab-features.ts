import type { DotFeature, DotPattern, DotShape, TerminalLine } from "@/components/ui/dot-matrix-feature-accordion";

/* Grid helpers (41 × 41 units) */
const node = (cx: number, cy: number, r: number, fill = 1): DotShape => ({ kind: "circle", cx, cy, r, fill });
const link = (x1: number, y1: number, x2: number, y2: number, strength = 0.55): DotShape => ({
  kind: "line", x1, y1, x2, y2, weight: 1, strength,
});
const box = (x: number, y: number, w: number, h: number, opts: { fill?: number; weight?: number } = {}): DotShape => ({
  kind: "box", x, y, w, h, ...opts,
});

/* Terminal line helpers */
const cmd = (text: string, prompt?: string): TerminalLine => ({ kind: "cmd", text, prompt });
const out = (text: string): TerminalLine => ({ kind: "out", text });

/* ------------------------------ patterns ------------------------------ */

const terminalWindow: DotPattern = [
  box(3, 5, 35, 31),
  link(3, 11, 38, 11, 0.6),
  node(7, 8, 0.9), node(10.5, 8, 0.9, 0.8), node(14, 8, 0.9, 0.6),
  link(8, 17, 13, 21, 1), link(13, 21, 8, 25, 1),
  link(17, 26, 26, 26, 1),
  link(17, 16, 33, 16, 0.35), link(17, 20, 29, 20, 0.25),
  link(8, 31, 31, 31, 0.3),
];

const networkServices: DotPattern = [
  node(20, 4, 1.8),
  ...[9, 20, 31].flatMap((mx, i): DotShape[] => {
    const leaves = [[5, 13], [16, 24], [27, 35]][i];
    return [
      link(20, 4, mx, 11),
      node(mx, 11, 1.5, 0.9),
      ...leaves.flatMap((lx): DotShape[] => [link(mx, 11, lx, 18), node(lx, 18, 1.2, 0.75)]),
    ];
  }),
  box(3, 25, 11, 11, { weight: 1.1 }),
  box(27, 25, 11, 11, { weight: 1.1 }),
  link(17, 29, 24, 29, 1), link(21.5, 27, 24, 29, 1), link(21.5, 31, 24, 29, 1),
  link(24, 33, 17, 33, 1), link(19.5, 31, 17, 33, 1), link(19.5, 35, 17, 33, 1),
];

const webStack: DotPattern = [0, 1, 2, 3].flatMap((i): DotShape[] => {
  const y = 4 + i * 9;
  return [
    box(5, y, 31, 6, { fill: 0.4 }),
    node(10, y + 3, 1.3),
    link(15, y + 3, 31, y + 3, 0.8),
    ...(i < 3 ? [link(20.5, y + 6, 20.5, y + 9, 0.6)] : []),
  ];
});

const vlanHosts: [number, number][] = [[10, 0.6], [20.5, 0.85], [31, 1]];
const routerOnAStick: DotPattern = [
  box(13, 3, 15, 7, { fill: 0.45 }),
  node(17, 6.5, 1.2),
  link(21, 6.5, 25, 6.5, 0.8),
  link(20.5, 10, 20.5, 17, 1),
  box(6, 17, 29, 6),
  ...vlanHosts.flatMap(([x, s]): DotShape[] => [link(x, 23, x, 32, s), node(x, 34, 2.2, s)]),
];

const wireless: DotPattern = [
  node(20, 31, 2.2),
  ...[8, 15, 22].map((r, i): DotShape => ({ kind: "arc", cx: 20, cy: 31, r, from: -135, to: -45, weight: 1.3, strength: 1 - i * 0.2 })),
  ...[6, 14, 22, 30].map((x) => link(x, 38, x + 4, 38, 0.5)),
];

const chip: DotPattern = [
  box(11, 11, 19, 19, { weight: 1.2 }),
  box(16, 16, 9, 9, { fill: 0.6 }),
  ...[14, 18, 22, 26].flatMap((p): DotShape[] => [
    link(6, p, 11, p, 0.7), link(30, p, 35, p, 0.7), link(p, 6, p, 11, 0.7), link(p, 30, p, 35, 0.7),
  ]),
];

/* ------------------------------ features ------------------------------ */
/* Terminal previews are illustrative sample output; replace with real captures from your labs. */

export const labFeatures: DotFeature[] = [
  {
    id: "linux-admin",
    title: "Linux System Administration (Debian 12/13)",
    description:
      "Daily-driving Debian 13 (Cinnamon) and administering servers from the CLI: systemd tuning, user and permission hardening, and SSH key-based access.",
    pattern: terminalWindow,
    preview: [
      cmd("systemctl is-active ssh"),
      out("active"),
      cmd("sshd -T | grep passwordauth"),
      out("passwordauthentication no"),
      cmd("stat -c '%a %U' ~/.ssh"),
      out("700 hexux"),
      cmd(""),
    ],
  },
  {
    id: "network-services",
    title: "Core Network Services (BIND9, Samba, VSFTPD)",
    description:
      "Authoritative local DNS zones with BIND9, cross-platform SMB file sharing via Samba, and secure file transfer with VSFTPD.",
    pattern: networkServices,
    preview: [
      cmd("named-checkzone lab.local db.lab"),
      out("zone lab.local/IN: loaded serial 1"),
      out("OK"),
      cmd("dig @127.0.0.1 www.lab.local +short"),
      out("192.168.10.20"),
      cmd("systemctl is-active smbd vsftpd"),
    ],
  },
  {
    id: "web-stack",
    title: "Web Stack Deployment (LEMP & Apache2)",
    description:
      "Deploying Nginx or Apache2 with PHP-FPM and MariaDB/MySQL over SSH on virtualized Debian environments.",
    pattern: webStack,
    preview: [
      cmd("systemctl is-active nginx php8.2-fpm"),
      out("active"),
      out("active"),
      cmd("curl -sI localhost | head -n 1"),
      out("HTTP/1.1 200 OK"),
      cmd("mariadb -Nse 'SELECT VERSION()'"),
      out("10.11.6-MariaDB-0+deb12u1"),
    ],
  },
  {
    id: "routing-switching",
    title: "Routing, Switching & MikroTik (MTCNA)",
    description:
      "VLAN segmentation, Router-on-a-Stick inter-VLAN routing, static routing and DHCP pools in Cisco Packet Tracer, plus MikroTik WinBox configuration.",
    pattern: routerOnAStick,
    preview: [
      cmd("show ip route static", "Router#"),
      out("S    10.20.0.0/24 [1/0] via 10.0.0.2"),
      out("S    10.30.0.0/24 [1/0] via 10.0.0.6"),
      cmd("show vlan brief | include act", "Switch#"),
      out("10   STAFF     active    Fa0/1"),
      out("20   LAB       active    Fa0/2"),
      cmd("/ip route print", "[admin@MikroTik] >"),
    ],
  },
  {
    id: "wireless-diagnostics",
    title: "Wireless Auditing & Diagnostics",
    description:
      "Lab-based 802.11 packet capture, interface monitoring and network troubleshooting on Linux.",
    pattern: wireless,
    preview: [
      cmd("sudo iw dev wlan0 set type monitor"),
      cmd("iw dev wlan0 info | grep type"),
      out("  type monitor"),
      cmd("sudo tcpdump -i wlan0 -c 1 -nn"),
      out("1 packet captured"),
      cmd(""),
    ],
  },
  {
    id: "hardware-tinkering",
    title: "Hardware & Embedded Tinkering",
    description:
      "Laptop disassembly, RAM and thermal upgrades, router hardware exploration, and DIY Python-driven hardware displays.",
    pattern: chip,
    preview: [
      cmd("sudo dmidecode -t memory | grep Size"),
      out("  Size: 8 GB"),
      out("  Size: 8 GB"),
      cmd("sensors | grep -m1 Package"),
      out("Package id 0:  +47.0°C"),
      cmd("python3 spotify_epaper.py"),
    ],
  },
];
