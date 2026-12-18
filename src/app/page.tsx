import { Hero } from "@/components/sections/home/hero";
import { WhatWeBuild } from "@/components/sections/home/what-we-build";
import { SelectedWork } from "@/components/sections/home/selected-work";
import { HowWeWork } from "@/components/sections/home/how-we-work";
import { FinalCta } from "@/components/sections/home/final-cta";
import { organizationSchema, professionalServiceSchema } from "@/lib/schema";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalServiceSchema()) }}
      />

      <Hero />
      <WhatWeBuild />
      <SelectedWork />
      <HowWeWork />
      <FinalCta />
    </>
  );
}
