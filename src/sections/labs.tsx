import { DotMatrixFeatureAccordion } from "@/components/ui/dot-matrix-feature-accordion";
import { Section } from "@/components/layout/section";
import { labFeatures } from "@/data/lab-features";

export function Labs() {
  return (
    <Section
      id="labs"
      title="Labs & Skills"
      description="Six areas I practice hands-on, from Debian servers to Packet Tracer and MikroTik. Point at the dots or pick an item to explore."
    >
      <DotMatrixFeatureAccordion features={labFeatures} />
    </Section>
  );
}
