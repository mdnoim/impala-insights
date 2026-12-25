import { test } from "node:test";
import assert from "node:assert/strict";
import areasJson from "../data/areas.json";
import listingsJson from "../data/listings.json";
import en from "../messages/en.json";
import ar from "../messages/ar.json";
import { calculate, SCORE_WEIGHTS } from "../lib/metrics";
import { parseLink } from "../lib/link";
import type { Area, Listing } from "../lib/types";

const areas = areasJson as Area[];
const listings = listingsJson as Listing[];

test("sample data is complete", () => {
  assert.equal(listings.length, 24);
  assert.equal(listings.filter((l) => l.city === "dubai").length, 12);
  assert.equal(new Set(listings.map((l) => l.id)).size, 24);
  for (const l of listings) assert.ok(areas.some((a) => a.id === l.areaId), l.id);
  for (const a of areas) assert.equal(a.history.apartment.at(-1)!.ppsf, a.avgPpsf.apartment);
});

test("metrics stay in believable ranges", () => {
  for (const l of listings) {
    const m = calculate(l, areas.find((a) => a.id === l.areaId))!;
    assert.ok(m.score >= 1 && m.score <= 10, l.id);
    assert.ok(m.longTerm.grossYieldPct > 3 && m.longTerm.grossYieldPct < 10, `${l.id} ${m.longTerm.grossYieldPct}`);
    assert.ok(m.longTerm.netYieldPct < m.longTerm.grossYieldPct, l.id);
    assert.ok(m.roi.totalPct > 5 && m.roi.totalPct < 80, `${l.id} ${m.roi.totalPct}`);
  }
});

test("score weights add up to one", () => {
  assert.ok(Math.abs(Object.values(SCORE_WEIGHTS).reduce((a: number, b) => a + b, 0) - 1) < 1e-9);
});

test("no benchmark area means no metrics", () => {
  assert.equal(calculate(listings[0], undefined), null);
});

test("links are recognised and other sites are refused", () => {
  assert.deepEqual(parseLink("https://impalarealestate.com/listing/11191813/"), { kind: "live", id: "live-11191813" });
  assert.deepEqual(parseLink(" www.impalarealestate.com/listing/11191813?x=1 "), { kind: "live", id: "live-11191813" });
  assert.equal(parseLink("https://impalarealestate.com/projects/some-tower/").kind, "project");
  assert.equal(parseLink("https://impalarealestate.com/about/").kind, "impalaOther");
  assert.equal(parseLink("https://impalarealestate.com.evil.com/listing/11191813/").kind, "otherSite");
  assert.equal(parseLink("https://impalarealestate.com@evil.com/listing/11191813/").kind, "otherSite");
  assert.equal(parseLink("https://www.bayut.com/property/1").kind, "otherSite");
  assert.equal(parseLink("IMP-S03").kind, "sample");
  assert.equal(parseLink("yas villa").kind, "text");
});

test("English and Arabic have the same keys and placeholders", () => {
  const E = en as Record<string, string>, A = ar as Record<string, string>;
  assert.deepEqual(Object.keys(E).sort(), Object.keys(A).sort());
  const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const k of Object.keys(E)) assert.equal(holes(E[k]), holes(A[k]), k);
});
