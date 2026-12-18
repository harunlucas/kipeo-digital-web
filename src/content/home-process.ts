import type { LucideIcon } from "lucide-react";
import { CodeXml, MessageSquareMore, PencilRuler, Rocket } from "lucide-react";

/**
 * The homepage "How we work" summary: four stages. A deliberately short view
 * of the fuller, eight-stage process on /studio (`studioJourneyStages` in
 * `studio.ts`), which the section links to.
 */
export type ProcessStage = {
  number: string;
  title: string;
  description: string;
  /** Decorative only; rendered `aria-hidden`. */
  icon: LucideIcon;
};

export const homeProcess = {
  intro: "A clear, collaborative process from the first conversation to a working solution.",
  link: { href: "/studio", label: "Our full process" },
  stages: [
    {
      number: "01",
      title: "Discover",
      description: "Understand the business, define requirements and agree on the project scope.",
      icon: MessageSquareMore,
    },
    {
      number: "02",
      title: "Design",
      description: "Shape the experience, technical architecture and delivery plan.",
      icon: PencilRuler,
    },
    {
      number: "03",
      title: "Develop",
      description: "Build, integrate and test the solution through visible milestones.",
      icon: CodeXml,
    },
    {
      number: "04",
      title: "Deliver",
      description: "Launch, document and hand over, with ongoing support as agreed.",
      icon: Rocket,
    },
  ] satisfies ProcessStage[],
};
