export type ParsedLink =
  | { kind: "live"; id: string }
  | { kind: "sample"; id: string }
  | { kind: "project" }
  | { kind: "impalaOther" }
  | { kind: "otherSite" }
  | { kind: "text" };

export const LIVE_ID = /^live-(\d{5,12})$/;
const HOSTS = new Set(["impalarealestate.com", "www.impalarealestate.com"]);

/** Works out what the visitor pasted. Only the digits of a listing link are ever used. */
export function parseLink(input: string): ParsedLink {
  const raw = input.trim();
  const sample = raw.match(/^imp-s(\d{2})$/i);
  if (sample) return { kind: "sample", id: raw.toLowerCase() };
  if (!/^https?:\/\//i.test(raw) && !/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(raw)) return { kind: "text" };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { kind: "text" };
  }
  if (!HOSTS.has(url.hostname.toLowerCase())) return { kind: "otherSite" };
  const listing = url.pathname.match(/^\/listing\/(\d{5,12})\/?$/);
  if (listing) return { kind: "live", id: `live-${listing[1]}` };
  if (/^\/(projects|off-plan)\//.test(url.pathname)) return { kind: "project" };
  return { kind: "impalaOther" };
}
