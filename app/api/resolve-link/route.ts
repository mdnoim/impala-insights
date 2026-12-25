import { getListing } from "@/lib/data-source";
import { LIVE_ID, parseLink } from "@/lib/link";
import { allow } from "@/lib/rate-limit";

const STATUS = { notFound: 404, rental: 422, incomplete: 422, unreachable: 502 } as const;

/** Reads one listing from impalarealestate.com. Every other site is refused before any request is made. */
export async function POST(request: Request) {
  if (!allow(request, "resolve", 20)) return Response.json({ error: "rateLimited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { url?: unknown; id?: unknown } | null;
  let id = typeof body?.id === "string" && LIVE_ID.test(body.id) ? body.id : "";
  if (!id && typeof body?.url === "string" && body.url.length < 500) {
    const link = parseLink(body.url);
    if (link.kind !== "live") return Response.json({ error: link.kind }, { status: 422 });
    id = link.id;
  }
  if (!id) return Response.json({ error: "notFound" }, { status: 400 });
  const { listing, error } = await getListing(id);
  if (!listing) return Response.json({ error }, { status: STATUS[error ?? "notFound"] });
  return Response.json({ listing });
}
