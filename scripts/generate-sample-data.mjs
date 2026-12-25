// Rebuilds data/areas.json and data/listings.json.
// EVERYTHING here is illustrative sample data, not market statistics.
// Run: npm run data
import { writeFileSync } from "node:fs";

const MONTHS = 36;
const END = { year: 2026, month: 12 };

// Small seeded generator, so the files are identical on every run.
function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function history(end, yearly, seed) {
  const rand = seeded(seed * 7919 + 13);
  const monthly = Math.pow(1 + yearly, 1 / 12) - 1;
  const out = [];
  for (let i = 0; i < MONTHS; i++) {
    const back = MONTHS - 1 - i;
    const m = END.month - 1 - back;
    const d = new Date(Date.UTC(END.year, m, 1));
    const wobble = back === 0 ? 0 : (rand() - 0.5) * 0.018 + Math.sin((i + seed) / 3.4) * 0.007;
    out.push({ month: d.toISOString().slice(0, 7), ppsf: Math.round((end / Math.pow(1 + monthly, back)) * (1 + wobble)) });
  }
  return out;
}

const NIGHTLY = [300, 420, 620, 900, 1400, 2200, 3200]; // AED by bedrooms: studio, 1, 2 … 6

const A = (type, en, ar, minutes) => ({ type, name: { en, ar }, minutes });

const areas = [
  { id: "al-reem", aliases: ["al reem island", "reem island"], name: { en: "Al Reem Island", ar: "جزيرة الريم" }, city: "abu-dhabi", ppsf: [1650, 1480], yields: [6.8, 5.4], night: 0.85, occ: 71, service: 16, yoy: 0.082, growth: 3.5, demand: 8.4,
    amenities: [A("mall", "Reem Mall", "ريم مول", 6), A("school", "Repton Abu Dhabi", "مدرسة ريبتون أبوظبي", 6), A("business", "ADGM, Al Maryah Island", "سوق أبوظبي العالمي، جزيرة الماريه", 8), A("park", "Reem Central Park", "حديقة الريم المركزية", 5), A("hospital", "Cleveland Clinic Abu Dhabi", "كليفلاند كلينك أبوظبي", 9), A("airport", "Zayed International Airport", "مطار زايد الدولي", 27)],
    risk: { en: "Many towers offer similar layouts here, so tenants can compare easily. Finishing and view matter for rent.", ar: "تتشابه وحدات كثيرة في أبراج الجزيرة، لذا يقارن المستأجرون بسهولة. جودة التشطيب والإطلالة تؤثران في الإيجار." } },
  { id: "yas", aliases: ["yas island"], name: { en: "Yas Island", ar: "جزيرة ياس" }, city: "abu-dhabi", ppsf: [2100, 1750], yields: [6.4, 5.0], night: 1.1, occ: 74, service: 17, yoy: 0.104, growth: 4.2, demand: 8.8,
    amenities: [A("leisure", "Ferrari World & Yas Waterworld", "عالم فيراري وياس ووتروورلد", 6), A("mall", "Yas Mall", "ياس مول", 6), A("beach", "Yas Beach", "شاطئ ياس", 8), A("school", "West Yas Academy", "أكاديمية غرب ياس", 8), A("golf", "Yas Links", "ياس لينكس", 8), A("airport", "Zayed International Airport", "مطار زايد الدولي", 12)],
    risk: { en: "Holiday demand follows the events calendar, so nightly rates can drop in the summer months.", ar: "يرتبط الطلب السياحي بموسم الفعاليات، لذا قد تنخفض أسعار الليلة في أشهر الصيف." } },
  { id: "saadiyat", aliases: ["saadiyat island", "al saadiyat island"], name: { en: "Saadiyat Island", ar: "جزيرة السعديات" }, city: "abu-dhabi", ppsf: [2850, 2050], yields: [5.2, 4.4], night: 1.5, occ: 69, service: 21, yoy: 0.118, growth: 4.5, demand: 9.0,
    amenities: [A("culture", "Louvre Abu Dhabi", "اللوفر أبوظبي", 6), A("beach", "Saadiyat Beach", "شاطئ السعديات", 5), A("school", "Cranleigh Abu Dhabi", "مدرسة كرانلي أبوظبي", 6), A("school", "NYU Abu Dhabi", "جامعة نيويورك أبوظبي", 7), A("golf", "Saadiyat Beach Golf Club", "نادي شاطئ السعديات للجولف", 6), A("airport", "Zayed International Airport", "مطار زايد الدولي", 24)],
    risk: { en: "Entry prices are high, which holds the rental yield below other islands. Returns rely more on price growth.", ar: "أسعار الدخول مرتفعة، ما يجعل العائد الإيجاري أقل من الجزر الأخرى. تعتمد العوائد أكثر على نمو السعر." } },
  { id: "hudayriyat", aliases: ["al hudayriat island", "hudayriyat island", "al hudayriyat island"], name: { en: "Al Hudayriyat Island", ar: "جزيرة الحديريات" }, city: "abu-dhabi", ppsf: [2050, 1300], yields: [5.3, 4.6], night: 1.0, occ: 62, service: 18, yoy: 0.095, growth: 4.0, demand: 7.6,
    amenities: [A("beach", "Marsana & Hudayriyat beaches", "مرسانا وشواطئ الحديريات", 6), A("leisure", "Surf Abu Dhabi", "سيرف أبوظبي", 8), A("park", "Bike Park & cycling tracks", "حديقة الدراجات ومساراتها", 6), A("mall", "Abu Dhabi Mall", "أبوظبي مول", 20), A("airport", "Zayed International Airport", "مطار زايد الدولي", 32)],
    risk: { en: "The island is still being built. Shops, schools and rental demand may take time to mature.", ar: "ما زالت الجزيرة قيد التطوير. قد تحتاج المتاجر والمدارس والطلب على الإيجار وقتًا لتنضج." } },
  { id: "masdar", aliases: ["masdar city"], name: { en: "Masdar City", ar: "مدينة مصدر" }, city: "abu-dhabi", ppsf: [1480, 1250], yields: [7.2, 5.6], night: 0.75, occ: 66, service: 14, yoy: 0.071, growth: 3.2, demand: 7.4,
    amenities: [A("business", "Masdar City Free Zone", "المنطقة الحرة لمدينة مصدر", 4), A("school", "MBZUAI", "جامعة محمد بن زايد للذكاء الاصطناعي", 5), A("mall", "My City Centre Masdar", "ماي سيتي سنتر مصدر", 5), A("park", "Masdar Park", "حديقة مصدر", 5), A("airport", "Zayed International Airport", "مطار زايد الدولي", 9)],
    risk: { en: "Demand depends on free-zone employers and university staff. New supply nearby could soften rents.", ar: "يعتمد الطلب على شركات المنطقة الحرة وموظفي الجامعة. قد يخفف المعروض الجديد القريب من الإيجارات." } },
  { id: "al-raha", aliases: ["al raha beach", "raha beach"], name: { en: "Al Raha Beach", ar: "شاطئ الراحة" }, city: "abu-dhabi", ppsf: [1620, 1550], yields: [6.6, 5.2], night: 0.95, occ: 68, service: 17, yoy: 0.068, growth: 3.1, demand: 7.9,
    amenities: [A("beach", "Al Raha Beach promenade", "ممشى شاطئ الراحة", 4), A("mall", "Al Raha Mall", "الراحة مول", 7), A("mall", "Yas Mall", "ياس مول", 11), A("school", "Raha International School", "مدرسة الراحة الدولية", 10), A("airport", "Zayed International Airport", "مطار زايد الدولي", 13)],
    risk: { en: "Some buildings are older. Check the service charge history and planned maintenance before you offer.", ar: "بعض المباني أقدم. راجع سجل رسوم الخدمة والصيانة المخطط لها قبل تقديم عرض." } },
  { id: "dubai-marina", aliases: ["dubai marina", "marina"], name: { en: "Dubai Marina", ar: "دبي مارينا" }, city: "dubai", ppsf: [2080, 2300], yields: [6.3, 5.0], night: 1.35, occ: 76, service: 18, yoy: 0.064, growth: 3.0, demand: 9.0,
    amenities: [A("beach", "JBR Beach", "شاطئ جي بي آر", 7), A("mall", "Dubai Marina Mall", "دبي مارينا مول", 5), A("metro", "DMCC Metro Station", "محطة مترو مركز دبي للسلع المتعددة", 6), A("leisure", "Marina Walk", "مارينا ووك", 3), A("golf", "Emirates Golf Club", "نادي الإمارات للجولف", 10), A("airport", "Dubai International Airport", "مطار دبي الدولي", 32)],
    risk: { en: "Holiday-home competition is strong. Good photos, reviews and management decide the occupancy.", ar: "المنافسة قوية بين بيوت العطلات. الصور الجيدة والتقييمات والإدارة تحدد نسبة الإشغال." } },
  { id: "downtown", aliases: ["downtown dubai", "downtown"], name: { en: "Downtown Dubai", ar: "وسط مدينة دبي" }, city: "dubai", ppsf: [2780, 2950], yields: [5.6, 4.5], night: 1.6, occ: 77, service: 24, yoy: 0.072, growth: 3.4, demand: 9.2,
    amenities: [A("mall", "The Dubai Mall", "دبي مول", 6), A("leisure", "Burj Khalifa & Dubai Fountain", "برج خليفة ونافورة دبي", 5), A("culture", "Dubai Opera", "دبي أوبرا", 5), A("metro", "Burj Khalifa/Dubai Mall Metro", "محطة مترو برج خليفة/دبي مول", 7), A("business", "DIFC", "مركز دبي المالي العالمي", 9), A("airport", "Dubai International Airport", "مطار دبي الدولي", 17)],
    risk: { en: "Much of the demand comes from visitors, so rental income can swing with the tourist season.", ar: "يأتي جزء كبير من الطلب من الزوار، لذا قد يتقلب دخل الإيجار مع الموسم السياحي." } },
  { id: "jvc", aliases: ["jvc (jumeirah village circle)", "jumeirah village circle", "jvc"], name: { en: "Jumeirah Village Circle", ar: "قرية جميرا الدائرية" }, city: "dubai", ppsf: [1380, 1150], yields: [7.4, 6.0], night: 0.8, occ: 70, service: 14, yoy: 0.058, growth: 2.6, demand: 8.0,
    amenities: [A("mall", "Circle Mall", "سيركل مول", 5), A("park", "Circle Park", "سيركل بارك", 5), A("school", "JSS International School", "مدرسة جي إس إس الدولية", 6), A("leisure", "Dubai Miracle Garden", "حديقة دبي المعجزة", 12), A("airport", "Dubai International Airport", "مطار دبي الدولي", 30)],
    risk: { en: "Many new buildings are due for handover, which could slow rent and price growth.", ar: "من المقرر تسليم مبانٍ جديدة كثيرة، ما قد يبطئ نمو الإيجار والسعر." } },
  { id: "business-bay", aliases: ["business bay"], name: { en: "Business Bay", ar: "الخليج التجاري" }, city: "dubai", ppsf: [2240, 2350], yields: [6.5, 5.0], night: 1.15, occ: 73, service: 19, yoy: 0.066, growth: 3.0, demand: 8.6,
    amenities: [A("leisure", "Dubai Water Canal", "قناة دبي المائية", 4), A("metro", "Business Bay Metro Station", "محطة مترو الخليج التجاري", 6), A("mall", "The Dubai Mall", "دبي مول", 9), A("business", "DIFC", "مركز دبي المالي العالمي", 10), A("airport", "Dubai International Airport", "مطار دبي الدولي", 18)],
    risk: { en: "Construction continues in parts of the district. Check for building sites near the unit.", ar: "ما زال البناء مستمرًا في أجزاء من المنطقة. تحقق من مواقع البناء القريبة من الوحدة." } },
  { id: "palm", aliases: ["palm jumeirah", "the palm jumeirah"], name: { en: "Palm Jumeirah", ar: "نخلة جميرا" }, city: "dubai", ppsf: [3450, 4600], yields: [5.0, 4.0], night: 2.0, occ: 72, service: 22, yoy: 0.089, growth: 3.8, demand: 9.1,
    amenities: [A("beach", "Palm West Beach", "بالم ويست بيتش", 6), A("mall", "Nakheel Mall", "نخيل مول", 7), A("leisure", "Aquaventure, Atlantis", "أكوافنتشر، أتلانتس", 10), A("metro", "Palm Monorail", "مونوريل النخلة", 7), A("airport", "Dubai International Airport", "مطار دبي الدولي", 33)],
    risk: { en: "The buyer pool is smaller at this price level, so a resale can take longer.", ar: "عدد المشترين أقل عند هذا المستوى السعري، لذا قد تستغرق إعادة البيع وقتًا أطول." } },
  { id: "dubai-hills", aliases: ["dubai hills estate", "dubai hills"], name: { en: "Dubai Hills Estate", ar: "دبي هيلز استيت" }, city: "dubai", ppsf: [2350, 2500], yields: [5.9, 4.6], night: 1.0, occ: 67, service: 17, yoy: 0.093, growth: 3.9, demand: 8.7,
    amenities: [A("mall", "Dubai Hills Mall", "دبي هيلز مول", 5), A("park", "Dubai Hills Park", "دبي هيلز بارك", 4), A("golf", "Dubai Hills Golf Club", "نادي دبي هيلز للجولف", 5), A("school", "GEMS Wellington Academy – Al Khail", "أكاديمية جيمس ولينغتون – الخيل", 8), A("hospital", "King's College Hospital Dubai", "مستشفى كينغز كوليدج دبي", 6), A("airport", "Dubai International Airport", "مطار دبي الدولي", 24)],
    risk: { en: "The area suits families more than tourists, so holiday-home occupancy may trail the coast.", ar: "تناسب المنطقة العائلات أكثر من السياح، لذا قد يقل إشغال بيوت العطلات عن المناطق الساحلية." } },
].map((a, i) => ({
  id: a.id, aliases: a.aliases, name: a.name, city: a.city,
  avgPpsf: { apartment: a.ppsf[0], villa: a.ppsf[1] },
  rentalYieldPct: { apartment: a.yields[0], villa: a.yields[1] },
  nightlyRateByBeds: NIGHTLY.map((n) => Math.round((n * a.night) / 5) * 5),
  occupancyPct: a.occ, serviceChargePerSqft: a.service, growthAssumptionPct: a.growth, demandScore: a.demand,
  history: { apartment: history(a.ppsf[0], a.yoy, i + 1), villa: history(a.ppsf[1], a.yoy * 0.92, i + 31) },
  amenities: a.amenities, riskNote: a.risk,
}));

// id, area, type, beds, baths, sqft, price vs. area average, year built, title EN, title AR, photos
const rows = [
  ["al-reem", "apartment", 2, 3, 1240, -0.09, 2019, "Canal-view two bedroom", "شقة بغرفتين وإطلالة على القناة", ["living-8", "dining-1", "bedroom-1", "kitchen-1"]],
  ["al-reem", "apartment", 1, 2, 810, 0.03, 2021, "Bright one bedroom near the park", "شقة مشرقة بغرفة نوم قرب الحديقة", ["living-1", "kitchen-1", "bedroom-2", "bath-1"]],
  ["yas", "townhouse", 3, 4, 2350, -0.04, 2020, "Corner townhouse with garden", "تاون هاوس زاوية مع حديقة", ["villa-5", "living-9", "dining-1", "bedroom-1"]],
  ["yas", "apartment", 1, 2, 790, -0.07, 2022, "One bedroom by the golf links", "شقة بغرفة نوم قرب ملعب الجولف", ["living-3", "bedroom-1", "kitchen-1", "bath-1"]],
  ["saadiyat", "villa", 5, 6, 6100, 0.06, 2018, "Beach-side family villa", "فيلا عائلية قرب الشاطئ", ["villa-9", "living-8", "dining-1", "bedroom-2"]],
  ["saadiyat", "apartment", 2, 3, 1390, -0.05, 2023, "Cultural district two bedroom", "شقة بغرفتين في المنطقة الثقافية", ["living-7", "dining-1", "bedroom-2", "bath-1"]],
  ["hudayriyat", "villa", 4, 5, 4650, -0.03, 2025, "Island villa with pool", "فيلا على الجزيرة مع مسبح", ["villa-8", "living-9", "bedroom-1", "kitchen-1"]],
  ["hudayriyat", "apartment", 2, 2, 1180, 0.08, 2025, "Sea-breeze two bedroom", "شقة بغرفتين قرب البحر", ["living-4", "kitchen-1", "bedroom-1", "bath-1"]],
  ["masdar", "apartment", 0, 1, 470, -0.08, 2022, "Smart studio for first buyers", "استوديو ذكي للمشتري الأول", ["living-6", "kitchen-1", "bath-1", "living-1"]],
  ["masdar", "apartment", 2, 2, 1090, -0.02, 2021, "Low-energy two bedroom", "شقة بغرفتين موفرة للطاقة", ["living-5", "bedroom-2", "kitchen-1", "bath-1"]],
  ["al-raha", "apartment", 3, 4, 2050, -0.11, 2014, "Waterfront three bedroom", "شقة بثلاث غرف على الواجهة المائية", ["living-4", "dining-1", "bedroom-1", "bath-1"]],
  ["al-raha", "townhouse", 4, 5, 3300, 0.05, 2016, "Canal townhouse with mooring", "تاون هاوس على القناة", ["villa-1", "living-9", "bedroom-2", "kitchen-1"]],
  ["dubai-marina", "apartment", 1, 2, 830, -0.06, 2017, "Marina Walk one bedroom", "شقة بغرفة نوم على مارينا ووك", ["living-5", "bedroom-1", "kitchen-1", "bath-1"]],
  ["dubai-marina", "apartment", 2, 3, 1360, 0.09, 2019, "High-floor two bedroom", "شقة بغرفتين في طابق مرتفع", ["living-9", "living-8", "bedroom-2", "bath-1"]],
  ["downtown", "apartment", 1, 2, 870, 0.04, 2018, "Boulevard one bedroom", "شقة بغرفة نوم على البوليفارد", ["khalifa", "living-7", "bedroom-2", "kitchen-1"]],
  ["downtown", "apartment", 3, 4, 2010, 0.14, 2021, "Skyline three bedroom", "شقة بثلاث غرف وإطلالة على الأفق", ["tower-2", "living-8", "dining-1", "bedroom-1"]],
  ["jvc", "apartment", 1, 2, 760, -0.1, 2022, "Value one bedroom with balcony", "شقة بغرفة نوم وشرفة بسعر مناسب", ["living-2", "bedroom-1", "kitchen-1", "bath-1"]],
  ["jvc", "townhouse", 4, 5, 3150, -0.05, 2017, "Quiet-street townhouse", "تاون هاوس في شارع هادئ", ["villa-6", "living-2", "dining-1", "bedroom-2"]],
  ["business-bay", "apartment", 0, 1, 460, -0.03, 2020, "Canal-side studio", "استوديو على القناة", ["tower-1", "living-6", "kitchen-1", "bath-1"]],
  ["business-bay", "apartment", 2, 3, 1290, -0.08, 2021, "Two bedroom close to DIFC", "شقة بغرفتين قرب المركز المالي", ["dubai-skyline", "living-1", "bedroom-1", "kitchen-1"]],
  ["palm", "villa", 5, 6, 5400, 0.03, 2012, "Frond villa with private beach", "فيلا على السعفة مع شاطئ خاص", ["villa-10", "living-8", "dining-1", "bedroom-1"]],
  ["palm", "apartment", 2, 3, 1480, -0.04, 2015, "Shoreline two bedroom", "شقة بغرفتين على الشاطئ", ["living-4", "bedroom-2", "dining-1", "bath-1"]],
  ["dubai-hills", "villa", 4, 5, 3900, -0.06, 2020, "Parkside four bedroom villa", "فيلا بأربع غرف قرب الحديقة", ["villa-4", "living-9", "kitchen-1", "bedroom-1"]],
  ["dubai-hills", "apartment", 1, 1, 720, 0.05, 2023, "One bedroom beside the mall", "شقة بغرفة نوم بجوار المول", ["living-3", "bedroom-1", "kitchen-1", "bath-1"]],
];

const listings = rows.map(([areaId, type, beds, baths, sqft, vsAvg, yearBuilt, en, ar, photos], i) => {
  const area = areas.find((a) => a.id === areaId);
  const avg = area.avgPpsf[type === "apartment" ? "apartment" : "villa"];
  const raw = avg * (1 + vsAvg) * sqft;
  const step = raw > 5e6 ? 50000 : 5000;
  return {
    id: `imp-s${String(i + 1).padStart(2, "0")}`, source: "sample", title: { en, ar },
    areaId, areaLabel: area.name, city: area.city, type, beds, baths, sqft,
    priceAed: Math.round(raw / step) * step, yearBuilt,
    photos: photos.map((p) => `/photos/${p}.jpg`),
  };
});

const write = (f, d) => writeFileSync(new URL(`../data/${f}`, import.meta.url), JSON.stringify(d, null, 1) + "\n");
write("areas.json", areas);
write("listings.json", listings);
console.log(`${areas.length} areas, ${listings.length} listings`);
