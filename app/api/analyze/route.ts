import Anthropic from "@anthropic-ai/sdk";
import { MAX_QUESTION } from "@/lib/config";
import { askClaude, hasKey, type Turn } from "@/lib/claude";
import { getAreas, getListing } from "@/lib/data-source";
import { demoAnswer, demoSummary } from "@/lib/demo-replies";
import { calculate, riskKeys } from "@/lib/metrics";
import { allow } from "@/lib/rate-limit";
import type { Locale } from "@/lib/types";

export const maxDuration = 60;

type Reply = { text: string; by: "claude" | "demo" };
const summaries = new Map<string, { at: number; reply: Reply }>();
const HOUR = 3_600_000;

const cleanHistory = (v: unknown): Turn[] => {
  if (!Array.isArray(v)) return [];
  const turns = v.slice(-6).flatMap((t): Turn[] => {
    const { role, content } = (t ?? {}) as Partial<Turn>;
    return (role === "user" || role === "assistant") && typeof content === "string" && content.trim()
      ? [{ role, content: content.slice(0, 1200) }] : [];
  });
  while (turns[0]?.role === "assistant") turns.shift();
  return turns;
};

/** The browser sends only a property id and a question. All figures are looked up and calculated here. */
export async function POST(request: Request) {
  if (!allow(request, "analyze", 20)) return Response.json({ error: "rateLimited" }, { status: 429 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "badRequest" }, { status: 400 });
  }
  const id = typeof body?.id === "string" ? body.id : "";
  const mode = body?.mode === "question" ? "question" : "summary";
  const locale: Locale = body?.locale === "ar" ? "ar" : "en";
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!id || (mode === "question" && (!question || question.length > MAX_QUESTION)))
    return Response.json({ error: "badRequest" }, { status: 400 });

  const { listing, error } = await getListing(id);
  if (!listing) return Response.json({ error }, { status: error === "unreachable" ? 502 : 404 });

  const area = (await getAreas()).find((a) => a.id === listing.areaId);
  const metrics = calculate(listing, area);
  const risks = metrics && area ? riskKeys(listing, metrics, area) : [];
  const demo = (): Reply => ({
    by: "demo",
    text: mode === "summary" ? demoSummary(listing, metrics, area, locale) : demoAnswer(question, listing, metrics, area, risks, locale),
  });
  if (!hasKey()) return Response.json(demo());

  const cacheKey = `${id}:${locale}:${listing.priceAed}`;
  const cached = mode === "summary" ? summaries.get(cacheKey) : undefined;
  if (cached && Date.now() - cached.at < HOUR) return Response.json(cached.reply);

  try {
    const text = await askClaude({ listing, area, metrics, risks, locale, mode, question, history: cleanHistory(body.history) });
    if (!text) return Response.json(demo());
    const reply: Reply = { text, by: "claude" };
    if (mode === "summary") {
      if (summaries.size > 500) summaries.clear();
      summaries.set(cacheKey, { at: Date.now(), reply });
    }
    return Response.json(reply);
  } catch (e) {
    // Log the kind of failure only. Never the key or the visitor's question.
    if (e instanceof Anthropic.AuthenticationError) console.error("[analyze] The API key was rejected. Check ANTHROPIC_API_KEY.");
    else if (e instanceof Anthropic.RateLimitError) console.error("[analyze] Claude API rate limit reached.");
    else if (e instanceof Anthropic.APIError) console.error(`[analyze] Claude API error ${e.status ?? "connection"}: ${e.name}`);
    else console.error("[analyze] Unexpected error:", e instanceof Error ? e.name : "unknown");
    return Response.json(demo());
  }
}
