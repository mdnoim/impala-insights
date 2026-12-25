import type { Metadata } from "next";
import { TrendsView } from "@/components/trends-view";

export const metadata: Metadata = { title: "Market trends" };
export default async function Page({ searchParams }: PageProps<"/trends">) {
  const { area } = await searchParams;
  return <TrendsView key={String(area)} highlight={typeof area === "string" ? area : undefined} />;
}
