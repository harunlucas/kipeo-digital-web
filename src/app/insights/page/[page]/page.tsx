import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArchivePageNumbers, getInsightArchive } from "@/lib/insights";
import {
  InsightsArchivePage,
  insightsArchiveMetadata,
} from "@/components/sections/insights/insights-archive-page";

/**
 * Archive pages 2…n (`/insights/page/2`). Only pages that have cards are
 * generated; anything else is a 404, and /insights/page/1 redirects to
 * /insights (next.config.ts). Each page is its own canonical.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const pages = await getArchivePageNumbers();
  return pages.map((page) => ({ page: String(page) }));
}

function parsePage(value: string): number | undefined {
  return /^[2-9]\d*$|^[1-9]\d+$/.test(value) ? Number(value) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/insights/page/[page]">): Promise<Metadata> {
  const page = parsePage((await params).page);
  const archive = page ? await getInsightArchive(page) : undefined;
  if (!page || !archive) return {};
  return insightsArchiveMetadata(page, archive.pageCount);
}

export default async function InsightsArchivePageN({ params }: PageProps<"/insights/page/[page]">) {
  const page = parsePage((await params).page);
  if (!page) notFound();
  return <InsightsArchivePage page={page} />;
}
