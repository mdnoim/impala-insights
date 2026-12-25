import type { Metadata } from "next";
import { ReportView } from "@/components/report-view";

export const metadata: Metadata = { title: "Property report" };

export default async function Page({ params }: PageProps<"/report/[id]">) {
  const { id } = await params;
  return <ReportView key={id} id={id} />;
}
