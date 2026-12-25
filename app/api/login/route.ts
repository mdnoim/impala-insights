import { cookies } from "next/headers";
import { COOKIE } from "@/lib/config";

/** Demo gate only. Replace with a real identity provider before storing personal data. */
const DEMO = { email: "demo@impala.app", password: "demo123" };

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email !== DEMO.email || body?.password !== DEMO.password) return Response.json({ error: "invalid" }, { status: 401 });
  (await cookies()).set(COOKIE.session, "demo", {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7, secure: process.env.NODE_ENV === "production",
  });
  return Response.json({ ok: true });
}
