// data.js — تحميل البيانات الحقيقية فقط (../data عند التشغيل من جذر الهدف، وإلا نسخة site/data)
import { DATA_FILES } from "./config.js";

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

export async function loadData() {
  let base = null, categories = null;
  for (const candidate of ["../data/", "data/"]) {
    try {
      categories = await fetchJson(candidate + "categories.json");
      base = candidate;
      break;
    } catch { /* جرّب المسار التالي */ }
  }
  if (!base) throw new Error("تعذّر تحميل categories.json من ../data/ أو data/ — شغّل خادمًا محليًا كما في README.");

  const perFile = await Promise.all(DATA_FILES.map((name) => fetchJson(`${base}${name}.json`)));
  const records = perFile.flat();
  const byId = new Map(records.map((r) => [r.id, r]));
  // التصنيفات الـ18 الرئيسية فقط؛ SDG-CAT-19 «غير مصنّف» بلا سجلات ويبقى في التقارير لا في الشبكة
  const mainCategories = categories.filter((c) => c.id !== "SDG-CAT-19");
  const categoryNames = Object.fromEntries(categories.map((c) => [c.slug, c.name_ar]));
  return { base, categories, mainCategories, categoryNames, records, byId };
}
