export interface Project {
  id: string;
  kind: string;
  title: string;
  summary: string;
  tags: readonly string[];
  /** Plain-text sketch shown in a mono block. */
  diagram?: string;
  artifact?: string;
}

export const projects: readonly Project[] = [
  {
    id: "lemp-wordpress",
    kind: "Virtualization lab",
    title: "Virtualized LEMP WordPress Infrastructure",
    summary:
      "A Debian 13 host managing a Debian 12 VM over NAT and Host-Only adapters, serving WordPress through SSH-administered Nginx, MariaDB and PHP.",
    tags: ["Debian 12", "Nginx", "MariaDB", "PHP-FPM", "WordPress", "SSH"],
    diagram: "host   Debian 13\n └─ ssh ─▶ vm   Debian 12\n           ├─ NAT        internet\n           └─ Host-Only  host access",
  },
  {
    id: "campus-topology",
    kind: "Packet Tracer lab",
    title: "Enterprise Campus Topology",
    summary:
      "Multi-VLAN switching with VTP, Router-on-a-Stick inter-VLAN routing, static routes and automated DHCP pools.",
    tags: ["Cisco Packet Tracer", "VLAN", "VTP", "Static routing", "DHCP"],
    diagram: "router  Router-on-a-Stick\n └─ trunk ─ switches (VTP)\n            └─ VLANs ─ DHCP pools",
  },
  {
    id: "spotify-epaper",
    kind: "Hardware and Python",
    title: "DIY Spotify E-Paper Display",
    summary:
      "A hardware display driven by Python and the Spotify API, built with team PRIA ABK for PKK/KIK coursework.",
    tags: ["Python", "Spotify API", "E-paper", "Hardware"],
    artifact: "spotify_epaper.py",
  },
  {
    id: "tri-lingual-portfolio",
    kind: "Web engineering",
    title: "Tri-Lingual Developer Portfolio (EN / ID / DE)",
    summary: "A responsive portfolio website that switches between English, Indonesian and German.",
    tags: ["Responsive web", "i18n", "EN", "ID", "DE"],
  },
];
