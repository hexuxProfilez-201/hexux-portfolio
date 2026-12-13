import { profile } from "@/data/profile";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 pb-28 pt-10 md:pb-10">
      <div className="container flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name} ({profile.handle}). {profile.major}, {profile.school}.
        </p>
        <p>Built with React, Vite and Tailwind CSS.</p>
      </div>
    </footer>
  );
}
