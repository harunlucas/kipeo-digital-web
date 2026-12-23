import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/og-image";
import { caseStudies, isGrowthStudy, portfolioGroupLabels } from "@/content/case-studies";
import { isVisible } from "@/lib/work-visibility";

export const size = ogImageSize;
export const contentType = ogImageContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // A draft's details stay private: its share image is generic unless work preview is on.
  const found = caseStudies.find((item) => item.slug === slug);
  const study = found && isVisible(found) ? found : undefined;

  if (study && isGrowthStudy(study)) {
    return renderOgImage({
      eyebrow: `${portfolioGroupLabels.growth} · ${study.client.name}`,
      heading: study.title,
    });
  }

  return renderOgImage({
    eyebrow: study?.category ?? "Work",
    heading: study?.title ?? "Kipeo Digital",
  });
}
