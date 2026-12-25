import type { Metadata } from "next";
import { LoginView } from "@/components/login-view";

export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  // Only paths inside this app are accepted, so the link can't send anyone to another site.
  const safe = typeof next === "string" && /^\/[a-z0-9]/i.test(next) ? next : "/";
  return <LoginView next={safe} />;
}
