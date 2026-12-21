// search.js — بحث وفلترة واكتشاف بلغة طبيعية بمطابقة محلية (كلمات/وسوم/مرادفات)
// مطابقة محلية شفافة بتعليل صلة لكل نتيجة — ليست ذكاءً توليديًا ولا تُدّعى كذلك.
import { statusGroup, TYPE_LABELS } from "./config.js";

export function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "")        // تشكيل
    .replace(/ـ/g, "")                        // تطويل
    .replace(/[إأآا]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s+#.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOPWORDS = new Set(normalize(
  "عايز عاوز اريد ابحث بحث عن في من الى علي ما هو هي ده دي أداة اداه تطبيق برنامج طريقة كيف ازاي " +
  "محتاج عندي فيه ليه بين كل ايضا مع بدون the a an for to of and or tool app how what with in on"
).split(" "));

// مرادفات عربي↔إنجليزي بسيطة لتوسيع المطابقة المحلية
const SYNONYMS = {
  "فيديو": ["video", "مونتاج"], "مونتاج": ["video", "فيديو", "editing"],
  "صوت": ["audio", "voice", "تعليق"], "تعليق": ["voice", "صوت"],
  "صوره": ["image", "صور", "تصميم"], "صور": ["image", "صوره"],
  "تصميم": ["design", "صوره"], "وكيل": ["agent", "وكلاء"], "وكلاء": ["agent", "وكيل"],
  "مهاره": ["skill", "skills"], "مهارات": ["skill", "skills"],
  "برمجه": ["code", "coding", "برمجيات"], "كود": ["code", "برمجه"],
  "بيانات": ["data", "تحليل"], "تحليل": ["data", "بيانات", "analysis"],
  "اتمته": ["automation", "workflow"], "طبي": ["medical", "صحي"],
  "محتوى": ["content"], "تعلم": ["learning", "كورس", "دروس"],
  "موشن": ["motion", "انيميشن"], "انيميشن": ["motion", "موشن"],
  "كونكتور": ["connector", "mcp"], "اضافه": ["plugin", "extension"],
  "امان": ["security", "خصوصيه"], "خصوصيه": ["security", "امان"],
  "معرفه": ["knowledge"], "اعمال": ["business", "تسويق"], "تسويق": ["business", "اعمال"],
  "مجاني": ["free", "مفتوح"], "مفتوح": ["open", "مجاني"],
};

export function tokenize(query) {
  const base = normalize(query).split(" ").filter((t) => t.length > 1 && !STOPWORDS.has(t));
  const expanded = new Map(); // token -> أصله في الاستعلام (للتعليل)
  for (const t of base) {
    if (!expanded.has(t)) expanded.set(t, t);
    for (const syn of SYNONYMS[t] || []) {
      const n = normalize(syn);
      if (!expanded.has(n)) expanded.set(n, t);
    }
  }
  return { base, expanded };
}

function fieldText(rec, categoryNames) {
  return {
    name: rec.name || "",
    tags: (rec.tags || []).join(" "),
    category: (rec.categories || []).map((c) => categoryNames[c] || c).join(" "),
    applications: (rec.practical_applications || []).join(" "),
    capabilities: (rec.capabilities || []).join(" "),
    tools: (rec.requirements_dependencies || []).join(" "),
    description: rec.description || "",
    type: TYPE_LABELS[rec.type] || rec.type || "",
  };
}

const FIELD_WEIGHTS = { name: 8, tags: 6, category: 5, applications: 4, tools: 4, capabilities: 3, type: 3, description: 2 };
const FIELD_LABELS = {
  name: "طابق الاسم", tags: "وسم", category: "تصنيف", applications: "حالة استخدام",
  tools: "أداة/متطلب", capabilities: "قدرة", type: "نوع", description: "الوصف",
};

/** يقيّم سجلًا مقابل استعلام طبيعي؛ يرجع {score, reasons[]} بتعليل صلة صريح. */
export function scoreRecord(query, rec, categoryNames = {}) {
  const { base, expanded } = tokenize(query);
  if (!base.length) return { score: 0, reasons: [] };
  const fields = fieldText(rec, categoryNames);
  const normFields = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, normalize(v)]));
  let score = 0;
  const reasons = [];
  const matchedBase = new Set();

  for (const [token, origin] of expanded) {
    for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
      if (normFields[field].includes(token)) {
        score += weight * (token === origin ? 1 : 0.6);
        matchedBase.add(origin);
        if (reasons.length < 3 && !reasons.some((r) => r.includes(`«${origin}»`))) {
          reasons.push(`${FIELD_LABELS[field]}: «${origin}»`);
        }
        break; // أعلى وزن فقط لكل كلمة
      }
    }
  }
  const phrase = normalize(query);
  if (phrase.length > 3 && normFields.name.includes(phrase)) {
    score += 15;
    reasons.unshift("عبارة البحث نفسها في الاسم");
  }
  // تغطية كلمات الاستعلام أهم من تكرار كلمة واحدة
  score *= 0.5 + matchedBase.size / base.length;
  return { score: Math.round(score * 10) / 10, reasons: reasons.slice(0, 3) };
}

const STATUS_RANK = { ready: 0, existing: 1, pending: 2, unverified: 3, rejected: 4 };
export function latestDate(rec) {
  return (rec.facebook_refs || []).map((f) => f.date || "").sort().at(-1) || "";
}

/**
 * فلترة شاملة: q (طبيعي) + category + status(مجموعة) + type + tag + tool + use(حالة استخدام)
 * ترجع [{rec, score, reasons}] مرتبة بالصلة ثم الحالة ثم الأحدث.
 */
export function filterRecords(records, filters = {}, categoryNames = {}) {
  const { q = "", category = "", status = "", type = "", tag = "", tool = "", use = "" } = filters;
  const nTag = normalize(tag), nTool = normalize(tool), nUse = normalize(use);
  const out = [];
  for (const rec of records) {
    if (category && !(rec.categories || []).includes(category)) continue;
    if (status && statusGroup(rec.verification_status) !== status) continue;
    if (type && rec.type !== type) continue;
    if (nTag && !normalize((rec.tags || []).join(" ")).includes(nTag)) continue;
    if (nTool && !normalize([...(rec.requirements_dependencies || []), ...(rec.tags || []), rec.name].join(" ")).includes(nTool)) continue;
    if (nUse && !normalize([...(rec.practical_applications || []), ...(rec.capabilities || []), rec.description].join(" ")).includes(nUse)) continue;
    if (q.trim()) {
      const { score, reasons } = scoreRecord(q, rec, categoryNames);
      if (score <= 0) continue;
      out.push({ rec, score, reasons });
    } else {
      out.push({ rec, score: 0, reasons: [] });
    }
  }
  out.sort((a, b) =>
    b.score - a.score ||
    STATUS_RANK[statusGroup(a.rec.verification_status)] - STATUS_RANK[statusGroup(b.rec.verification_status)] ||
    latestDate(b.rec).localeCompare(latestDate(a.rec)) ||
    a.rec.id.localeCompare(b.rec.id));
  return out;
}
