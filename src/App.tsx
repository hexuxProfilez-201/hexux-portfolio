import { SiteFooter } from "@/components/layout/site-footer";
import { LiquidNavbar } from "@/components/ui/liquid-navbar";
import { Certifications } from "@/sections/certifications";
import { Contact } from "@/sections/contact";
import { Hero } from "@/sections/hero";
import { Labs } from "@/sections/labs";
import { Projects } from "@/sections/projects";

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-pill focus:bg-background focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <LiquidNavbar />
      <main id="main">
        <Hero />
        <Labs />
        <Certifications />
        <Projects />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
