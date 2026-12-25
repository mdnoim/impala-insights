import type { Area, Listing, Locale } from "./types";
import type { Metrics, RiskKey } from "./metrics";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";

/** Replies used when no API key is set, or when the AI service can't be reached. Built from the report's own figures. */
const n = (v: number) => Math.round(v).toLocaleString("en-US");
const DICT: Record<Locale, Record<string, string>> = { en, ar };

function priceLine(m: Metrics, area: Area, l: Locale) {
  const d = Math.abs(m.vsAreaPct);
  const name = area.name[l];
  if (l === "ar") {
    const rel = d < 1 ? "مساوٍ تقريبًا لمتوسط" : m.vsAreaPct < 0 ? `أقل بنسبة ${d}% من متوسط` : `أعلى بنسبة ${d}% من متوسط`;
    return `سعر القدم المربعة ${n(m.ppsf)} درهم، وهو ${rel} ${name} البالغ ${n(m.areaPpsf)} درهم.`;
  }
  const rel = d < 1 ? "in line with" : `${d}% ${m.vsAreaPct < 0 ? "below" : "above"}`;
  return `At AED ${n(m.ppsf)} per sq ft, the asking price is ${rel} the ${name} average of AED ${n(m.areaPpsf)}.`;
}

export function demoSummary(listing: Listing, m: Metrics | null, area: Area | undefined, l: Locale): string {
  if (!m || !area)
    return l === "ar"
      ? `السعر المطلوب ${n(listing.priceAed)} درهم لمساحة ${n(listing.sqft)} قدم مربعة. لا تتوفر بيانات سوق تجريبية لهذه المنطقة بعد، لذا لا يمكن تقدير الإيجار أو العائد.`
      : `The asking price is AED ${n(listing.priceAed)} for ${n(listing.sqft)} sq ft. There is no sample market data for this area yet, so rent and return can't be estimated.`;
  const shortBetter = m.shortTerm.netYieldPct > m.longTerm.netYieldPct;
  if (l === "ar")
    return `${priceLine(m, area, l)} يُقدَّر الإيجار السنوي بنحو ${n(m.longTerm.yearlyRent)} درهم، أي عائد إجمالي ${m.longTerm.grossYieldPct}%. ${shortBetter ? "الإيجار القصير يحقق صافيًا أعلى قليلًا، لكنه يحتاج إلى إدارة أكثر." : "الإيجار الطويل يحقق صافيًا أعلى من الإيجار القصير، وبجهد أقل."} ${area.riskNote.ar}`;
  return `${priceLine(m, area, l)} Long-term rent is estimated at AED ${n(m.longTerm.yearlyRent)} a year, a ${m.longTerm.grossYieldPct}% gross yield. ${shortBetter ? "Short stays keep slightly more after costs, but need more work." : "Long-term rent keeps more after costs than short stays, with less work."} ${area.riskNote.en}`;
}

export function demoAnswer(question: string, listing: Listing, m: Metrics | null, area: Area | undefined, risks: RiskKey[], l: Locale): string {
  if (!m || !area) return demoSummary(listing, m, area, l);
  const q = question.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const { shortTerm: s, longTerm: r, roi } = m;

  if (has("airbnb", "short", "holiday", "night", "booking", "قصير", "عطل", "ليلة", "سياح")) {
    const good = s.netYieldPct >= r.netYieldPct;
    return l === "ar"
      ? `${good ? "نعم، الأرقام تدعم ذلك." : "ممكن، لكن الإيجار الطويل أفضل في هذه الأرقام."} نقدّر سعر الليلة بـ ${n(s.nightly)} درهم مع إشغال ${s.occupancyPct}%، أي نحو ${n(s.yearlyGross)} درهم سنويًا قبل التكاليف و${n(s.yearlyNet)} بعدها. الصافي ${s.netYieldPct}% مقابل ${r.netYieldPct}% للإيجار الطويل. ${ar["risk.shortTermRules"]}`
      : `${good ? "Yes, the numbers support it." : "It can work, but long-term rent looks better on these numbers."} We estimate AED ${n(s.nightly)} a night at ${s.occupancyPct}% occupancy. That is about AED ${n(s.yearlyGross)} a year before costs and AED ${n(s.yearlyNet)} after, a net ${s.netYieldPct}% against ${r.netYieldPct}% for long-term rent. ${en["risk.shortTermRules"]}`;
  }
  if (has("risk", "downside", "worry", "problem", "مخاطر", "خطر", "سلبيات")) {
    const list = [...risks.map((k) => DICT[l][`risk.${k}`]), area.riskNote[l]].slice(0, 3);
    return `${l === "ar" ? "أبرز ما يجب الانتباه إليه:" : "The main points to check:"} ${list.join(" ")}`;
  }
  if (has("roi", "5-year", "5 year", "five", "return", "invest", "عائد 5", "5 سنوات", "استثمار"))
    return l === "ar"
      ? `العائد التقديري خلال 5 سنوات هو ${roi.totalPct}%. يشمل نمو السعر بنحو ${n(roi.growth)} درهم وصافي إيجار ${n(roi.netRent)} درهم، ناقص رسوم ${n(roi.costs)} درهم. نفترض نموًا بنسبة ${roi.growthPct}% سنويًا، وهو غير مضمون، ولا نحتسب تكاليف التمويل.`
      : `The 5-year estimate is ${roi.totalPct}% in total. It adds about AED ${n(roi.growth)} of price growth and AED ${n(roi.netRent)} of net rent, then takes off AED ${n(roi.costs)} in fees. It assumes ${roi.growthPct}% growth a year, which isn't guaranteed, and leaves out mortgage costs.`;
  if (has("price", "fair", "expensive", "cheap", "overpriced", "worth", "negotiat", "offer", "سعر", "عادل", "غالي", "رخيص", "تفاوض"))
    return l === "ar"
      ? `${priceLine(m, area, l)} ${m.vsAreaPct > 3 ? "هناك مجال للتفاوض ما لم تبرر الإطلالة أو التشطيب الفرق." : "يبدو السعر معقولًا، لكن تحقق من الحالة والإطلالة قبل تقديم عرض."}`
      : `${priceLine(m, area, l)} ${m.vsAreaPct > 3 ? "There is room to negotiate unless the view or finish explains the gap." : "It looks reasonable, but check the condition and view before you make an offer."}`;
  if (has("rent", "yield", "tenant", "إيجار", "عائد", "مستأجر"))
    return l === "ar"
      ? `نقدّر الإيجار السنوي بنحو ${n(r.yearlyRent)} درهم، أي عائد إجمالي ${r.grossYieldPct}% وصافٍ ${r.netYieldPct}% بعد رسوم الخدمة والإدارة.`
      : `We estimate long-term rent at about AED ${n(r.yearlyRent)} a year. That is a ${r.grossYieldPct}% gross yield, or ${r.netYieldPct}% after service charges and management.`;
  if (has("school", "famil", "near", "mall", "metro", "beach", "airport", "مدرس", "عائل", "قريب", "مول", "مترو", "شاطئ", "مطار")) {
    const list = area.amenities.slice(0, 4).map((a) => (l === "ar" ? `${a.name.ar} (${a.minutes} د)` : `${a.name.en} (${a.minutes} min)`));
    return l === "ar" ? `بالقرب منه بالسيارة تقريبًا: ${list.join("، ")}.` : `Nearby, by approximate drive time: ${list.join(", ")}.`;
  }
  return l === "ar"
    ? `تقييم هذا العقار ${m.score} من 10. ${demoSummary(listing, m, area, l)} يمكنك أن تسأل عن السعر أو الإيجار أو الإيجار القصير أو المخاطر.`
    : `This property scores ${m.score} out of 10. ${demoSummary(listing, m, area, l)} You can ask about price, rent, short stays or risks.`;
}
