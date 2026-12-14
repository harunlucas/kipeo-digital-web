import { ogImageContentType, ogImageSize } from "@/lib/og-image";
import { renderInsightShareImage } from "@/lib/insight-og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = "Kipeo Digital Insights article";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderInsightShareImage(slug);
}
