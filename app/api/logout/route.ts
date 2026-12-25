import { cookies } from "next/headers";
import { COOKIE } from "@/lib/config";

export async function POST() {
  (await cookies()).delete(COOKIE.session);
  return Response.json({ ok: true });
}
