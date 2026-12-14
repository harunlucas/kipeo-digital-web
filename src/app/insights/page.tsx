import type { Metadata } from "next";
import { getInsightArchive } from "@/lib/insights";
import {
  InsightsArchivePage,
  insightsArchiveMetadata,
} from "@/components/sections/insights/insights-archive-page";

export async function generateMetadata(): Promise<Metadata> {
  const archive = await getInsightArchive(1);
  return insightsArchiveMetadata(1, archive?.pageCount ?? 1);
}

export default function InsightsPage() {
  return <InsightsArchivePage page={1} />;
}
