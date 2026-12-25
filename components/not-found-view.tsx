"use client";
import { SearchX } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { EmptyState, LinkButton } from "./ui";

export function NotFoundView() {
  const { t } = useApp();
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center p-4">
      <EmptyState icon={<SearchX className="size-6" aria-hidden />} title={t("notfound.title")} body={t("notfound.body")}><LinkButton href="/">{t("report.errorBack")}</LinkButton></EmptyState>
    </main>
  );
}
