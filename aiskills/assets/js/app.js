// app.js — توجيه hash وعرض الصفحات (يربط البيانات والبحث والعرض والتخزين)
import { loadData } from "./data.js";
import { filterRecords, latestDate } from "./search.js";
import { favorites, recent } from "./store.js";
import { STATUS_GROUPS, TYPE_LABELS, statusGroup, statusDetail } from "./config.js";
import { esc, recordCard, categoryCard, generativeSlot, emptyState, statusBadge, typeBadge, favButton, categoryIcon, categoryColor, recordArt, sourceButtons, executionPromptBlock, typeIcon, actionIcon, statusIcon } from "./render.js";

const app = document.getElementById("app");
let DB = null;
const PAGE_SIZE = 60;
let shownCount = PAGE_SIZE;

function updateFavCount() {
  const n = favorites.list().length;
  document.getElementById("fav-count").textContent = n;
  const bottom = document.getElementById("bottom-fav-count");
  if (bottom) bottom.textContent = n;
}

// شريط تصنيفات أفقي (scroll-snap) + عمود جانبي sticky للكمبيوتر + حالة نشطة للتنقّل
function renderChrome(activePage, activeCategory = "") {
  const strip = document.getElementById("cat-strip");
  if (strip) {
    strip.innerHTML = DB.mainCategories.map((c) => {
      const count = DB.records.filter((r) => r.categories.includes(c.slug)).length;
      return `<a class="cat-chip${c.slug === activeCategory ? " is-active" : ""}" href="#/category/${esc(c.slug)}"
        style="--cat:${categoryColor(c.slug)}">${categoryIcon(c.slug, 44, `تصنيف ${c.name_ar}`)}${esc(c.name_ar)} <strong>${count}</strong></a>`;
    }).join("");
  }
  const sidebar = document.getElementById("sidebar");
  if (sidebar) {
    const st = stats();
    sidebar.innerHTML = `
      <nav class="side-nav" aria-label="تصنيفات">
        <h2>التصنيفات</h2>
        ${DB.mainCategories.map((c) => {
          const count = DB.records.filter((r) => r.categories.includes(c.slug)).length;
          return `<a class="side-link${c.slug === activeCategory ? " is-active" : ""}" href="#/category/${esc(c.slug)}"
            style="--cat:${categoryColor(c.slug)}"><span class="side-icon">${categoryIcon(c.slug, 48, `تصنيف ${c.name_ar}`)}</span>
            <span>${esc(c.name_ar)}</span><strong>${count}</strong></a>`;
        }).join("")}
      </nav>
      <nav class="side-nav" aria-label="حالات التحقق">
        <h2>حالات التحقق</h2>
        ${Object.entries(STATUS_GROUPS).map(([k, v]) =>
          `<a class="side-link" href="#/search?status=${k}">${statusIcon(k, 44)}<span>${v.label}</span><strong>${st[k]}</strong></a>`).join("")}
        <a class="side-link" href="#/inventory">${actionIcon("list", 44)}<span>جرد كل السجلات</span><strong>${st.total}</strong></a>
      </nav>`;
  }
  document.querySelectorAll?.(".bottom-nav a").forEach((a) => {
    const on = a.dataset.nav === activePage;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute?.("aria-current");
  });
}

function stats() {
  const { records, mainCategories } = DB;
  const byGroup = (g) => records.filter((r) => statusGroup(r.verification_status) === g).length;
  return {
    total: records.length,
    categories: mainCategories.length,
    ready: byGroup("ready"),
    existing: byGroup("existing"),
    pending: byGroup("pending"),
    unverified: byGroup("unverified"),
    rejected: byGroup("rejected"),
    official: records.filter((r) => r.official_source).length,
  };
}

function searchForm(values = {}) {
  const { q = "", category = "", status = "", type = "", tag = "", tool = "", use = "" } = values;
  const catOptions = DB.mainCategories.map((c) =>
    `<option value="${esc(c.slug)}"${c.slug === category ? " selected" : ""}>${esc(c.name_ar)}</option>`).join("");
  const statusOptions = Object.entries(STATUS_GROUPS).map(([k, v]) =>
    `<option value="${k}"${k === status ? " selected" : ""}>${v.label}</option>`).join("");
  const typeOptions = Object.entries(TYPE_LABELS).map(([k, v]) =>
    `<option value="${k}"${k === type ? " selected" : ""}>${v}</option>`).join("");
  return `<form id="search-form" class="search-box" role="search">
    <label class="search-main">
      <span class="search-label">${actionIcon("search", 54)}ابحث أو اكتشف بلغتك الطبيعية</span>
      <input type="search" name="q" value="${esc(q)}" autocomplete="off"
        placeholder="مثال: عايز أداة مونتاج فيديو مجانية، أو وكيل برمجة…">
    </label>
    <details class="advanced-filters"${category || status || type || tag || tool || use ? " open" : ""}>
      <summary>${actionIcon("filter", 44)}فلاتر متقدمة — تصنيف وحالة ونوع ووسم وأداة</summary>
    <div class="filter-grid">
      <label>التصنيف<select name="category"><option value="">كل التصنيفات</option>${catOptions}</select></label>
      <label>حالة التحقق<select name="status"><option value="">كل الحالات</option>${statusOptions}</select></label>
      <label>النوع<select name="type"><option value="">كل الأنواع</option>${typeOptions}</select></label>
      <label>وسم<input type="text" name="tag" value="${esc(tag)}" placeholder="Claude"></label>
      <label>أداة / متطلب<input type="text" name="tool" value="${esc(tool)}" placeholder="MCP"></label>
      <label>حالة استخدام<input type="text" name="use" value="${esc(use)}" placeholder="مونتاج"></label>
    </div>
    </details>
    <div class="search-actions">
      <button type="submit" class="btn btn-primary">${actionIcon("search", 42, "cream")}بحث واكتشاف</button>
      <a class="btn btn-ghost" href="#/search">${actionIcon("reset", 42)}تصفير الفلاتر</a>
    </div>
    <p class="honest-note">الاكتشاف هنا <strong>مطابقة محلية</strong> بالكلمات والوسوم والمرادفات داخل قاعدة البيانات الفعلية،
      مع تعليل صلة لكل نتيجة — ليس ذكاءً توليديًا ولا يخترع نتائج من خارج السجلات.</p>
  </form>`;
}

function bindSearchForm() {
  const form = document.getElementById("search-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (String(v).trim()) params.set(k, String(v).trim());
    location.hash = `#/search${params.toString() ? "?" + params : ""}`;
    if (location.hash === `#/search${params.toString() ? "?" + params : ""}`) route();
  });
}

function resultGrid(items) {
  if (!items.length) return emptyState("لا نتائج مطابقة", "جرّب كلمات أقل أو صفِّر أحد الفلاتر — البحث لا يعرض إلا سجلات حقيقية من القاعدة.");
  const visible = items.slice(0, shownCount);
  const more = items.length > shownCount
    ? `<div class="more-row"><button type="button" class="btn btn-ghost" id="show-more">${actionIcon("layers", 42)}عرض المزيد (${items.length - shownCount} متبقٍ)</button></div>` : "";
  return `<p class="result-count">${items.length} نتيجة</p>
    <div class="record-grid">${visible.map(({ rec, reasons }) => recordCard(rec, { categoryNames: DB.categoryNames, reasons })).join("")}</div>${more}`;
}

function bindShowMore(rerender) {
  document.getElementById("show-more")?.addEventListener("click", () => { shownCount += PAGE_SIZE; rerender(); });
}

/* ---------------- الصفحات ---------------- */

function homePage() {
  const s = stats();
  const featured = filterRecords(DB.records, { status: "ready" }, DB.categoryNames).slice(0, 6).map((x) => x.rec);
  const latest = [...DB.records].sort((a, b) => latestDate(b).localeCompare(latestDate(a)) || a.id.localeCompare(b.id)).slice(0, 6);
  const recentRecs = recent.list().map((id) => DB.byId.get(id)).filter(Boolean).slice(0, 3);
  const statusChips = Object.entries(STATUS_GROUPS).map(([k, v]) =>
    `<a class="chip" href="#/search?status=${k}">${statusIcon(k, 40)}${v.label} <strong>${s[k]}</strong></a>`).join("");

  app.innerHTML = `
  <section class="hero">
    <div class="hero-text">
      <h1>مهارات ووكلاء وأدوات ذكاء اصطناعي… مصنّفة وموثّقة، لا مجرد روابط</h1>
      <p>قاعدة معرفة عربية من <strong>${s.total}</strong> سجلًا في <strong>${s.categories}</strong> تصنيفًا،
         كل سجل بحالة تحقق ظاهرة ومصدر ومرتبطات. الادعاء غير الموثّق يبقى موسومًا كما هو.</p>
      <p class="hero-domain">${actionIcon("globe", 44, "deep")}<span dir="ltr">AiSkiLLs.DrGendy.com</span></p>
    </div>
    ${generativeSlot("hero", "بطل الرئيسية — رسم Gemini التوليدي القادم",
      "صيدلي/باحث عربي يرتّب بطاقات مهارات تتحول لعقد معرفية زمردية وبترولية وذهبية على عاجي.")}
  </section>

  <section class="stats" aria-label="إحصائيات حقيقية من البيانات">
    <div class="stat">${actionIcon("layers", 54)}<strong>${s.total}</strong><span>سجل معرفي</span></div>
    <div class="stat">${actionIcon("grid", 54, "petrol")}<strong>${s.categories}</strong><span>تصنيفًا رئيسيًا</span></div>
    <div class="stat">${actionIcon("check", 54)}<strong>${s.ready + s.existing}</strong><span>جاهز أو موجود أصلًا</span></div>
    <div class="stat">${actionIcon("official", 54, "gold")}<strong>${s.official}</strong><span>بمصدر رسمي موثّق</span></div>
  </section>

  <section class="honest-note" aria-label="حدود الاستخراج والتحقق">
    <strong>حدود الاستخراج بصراحة:</strong> هذا الفهرس غير مكتمل؛ 398 مشاركة قديمة رجعت بلا نص فتعذّر تصنيفها، و81 منشورًا بلا نص في تحديث 27 نوفمبر–18 ديسمبر؛
    الـ479 موثقة عددًا وسببًا في تقارير الاستخراج، لا كسجلات مخترعة هنا.
    وفي فحص 21 ديسمبر 2026 خرجت كل السجلات المعلقة الـ274 من «قيد التحقق»: 95 وُثّقت من مصدر رسمي،
    و178 لم يُعثر لها على مصدر رسمي مؤكد، وواحد تعذّر الوصول لمصدره — والموسوم «بلا مصدر رسمي مؤكد» لا يُعامل كموثّق.
  </section>

  ${searchForm()}
  <div class="chip-row" aria-label="فلترة سريعة بالحالة">${statusChips}</div>

  <section class="howto" aria-labelledby="howto-h">
    <h2 id="howto-h" class="section-title">إزاي تستخدم أي عنصر؟</h2>
    <ol class="steps">
      <li><span class="step-num">1</span>${actionIcon("search", 64, "cream")}<strong class="step-title">اختار تصنيف أو ابحث</strong><span class="step-desc">تصفّح التصنيفات أو اكتب كلمة البحث</span></li>
      <li><span class="step-num">2</span>${actionIcon("cursor", 64, "cream")}<strong class="step-title">افتح بطاقة العنصر</strong><span class="step-desc">اقرأ الشرح وحالة التحقق والمصدر</span></li>
      <li><span class="step-num">3</span>${actionIcon("copy", 64, "cream")}<strong class="step-title">انسخ البرومبت التنفيذي</strong><span class="step-desc">بضغطة واحدة انسخ النص الكامل الجاهز</span></li>
      <li><span class="step-num">4</span>${typeIcon("agent", 64)}<strong class="step-title">الصقه عند أي وكيل</strong><span class="step-desc">وابدأ التنفيذ فورًا</span></li>
    </ol>
  </section>

  <section aria-labelledby="types-h">
    <h2 id="types-h" class="section-title">تصفّح حسب النوع</h2>
    <div class="type-grid">
      ${Object.entries(TYPE_LABELS).map(([k, v]) => `
        <a class="type-card" href="#/search?type=${k}">
          <span class="type-card-icon">${typeIcon(k, 88)}</span>
          <strong>${v}</strong>
          <span class="type-card-count">${DB.records.filter((r) => r.type === k).length} سجل</span>
        </a>`).join("")}
    </div>
  </section>

  <section aria-labelledby="cats-h">
    <h2 id="cats-h" class="section-title">التصنيفات الـ${s.categories}</h2>
    <div class="category-grid">
      ${DB.mainCategories.map((c) => categoryCard(c, DB.records.filter((r) => r.categories.includes(c.slug)).length)).join("")}
    </div>
  </section>

  <section aria-labelledby="feat-h">
    <h2 id="feat-h" class="section-title">مبرزة — جاهزة وموثّقة من مصدر رسمي</h2>
    <div class="record-grid">${featured.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div>
  </section>

  <section aria-labelledby="latest-h">
    <h2 id="latest-h" class="section-title">أحدث ما دخل القاعدة</h2>
    <div class="record-grid">${latest.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div>
  </section>

  ${recentRecs.length ? `<section aria-labelledby="recent-h">
    <h2 id="recent-h" class="section-title">أخيرًا شوهد</h2>
    <div class="record-grid">${recentRecs.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div>
  </section>` : ""}

  <section aria-labelledby="art-h">
    <h2 id="art-h" class="section-title">رسوم توليدية قادمة من Gemini</h2>
    <div class="slot-grid">
      ${generativeSlot("video", "رسم قسم الفيديو القادم", "كلاكيت نحاسي وجدول لقطات ومؤشر قص على كريمي.")}
      ${generativeSlot("medical", "رسم القسم الطبي القادم", "قارورة وبطاقة فحص وشبكة تصنيف طبية على عاجي.")}
    </div>
  </section>`;
  bindSearchForm();
}

function searchPage(params) {
  const filters = Object.fromEntries(["q", "category", "status", "type", "tag", "tool", "use"].map((k) => [k, params.get(k) || ""]));
  const items = filterRecords(DB.records, filters, DB.categoryNames);
  const render = () => {
    app.innerHTML = `<a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية</a>
      <nav class="breadcrumb" aria-label="مسار التنقل"><a href="#/">${actionIcon("home", 36)}الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">بحث واكتشاف</span></nav>
      <h1 class="page-title">بحث واكتشاف</h1>${searchForm(filters)}${resultGrid(items)}`;
    bindSearchForm(); bindShowMore(render);
  };
  render();
}

function categoryPage(slug, params) {
  const cat = DB.categories.find((c) => c.slug === slug);
  if (!cat) { app.innerHTML = emptyState("تصنيف غير موجود", "ارجع للرئيسية واختر تصنيفًا من الشبكة."); return; }
  const status = params.get("status") || "", type = params.get("type") || "";
  const items = filterRecords(DB.records, { category: slug, status, type }, DB.categoryNames);
  const totalInCat = DB.records.filter((r) => r.categories.includes(slug)).length;
  const slot = slug === "06_VIDEO_PRODUCTION"
    ? generativeSlot("video", "رسم قسم الفيديو القادم", "كلاكيت نحاسي وجدول لقطات ومؤشر قص على كريمي.")
    : slug === "13_MEDICAL_AI"
      ? generativeSlot("medical", "رسم القسم الطبي القادم", "قارورة وبطاقة فحص وشبكة تصنيف طبية على عاجي.")
      : "";
  const render = () => {
    app.innerHTML = `
    <a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية والتصنيفات</a>
    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="#/">${actionIcon("home", 36)}الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">${esc(cat.name_ar)}</span></nav>
    <section class="category-hero" style="--cat:${categoryColor(slug)}">
      <div class="cat-icon big">${categoryIcon(slug, 98, `تصنيف ${cat.name_ar}`)}</div>
      <div><h1 class="page-title">${esc(cat.name_ar)}</h1>
      <p>${totalInCat} سجل في هذا التصنيف (منها ${cat.primary_record_count} بتصنيف أساسي هنا).</p></div>
    </section>
    ${slot}
    <nav class="cat-pager" aria-label="تنقّل بين التصنيفات">
      ${(() => { const i = DB.mainCategories.findIndex((c) => c.slug === slug);
        const prev = DB.mainCategories[(i - 1 + DB.mainCategories.length) % DB.mainCategories.length];
        const next = DB.mainCategories[(i + 1) % DB.mainCategories.length];
        return `<a class="btn btn-ghost" href="#/category/${esc(prev.slug)}">${actionIcon("back", 42)}${esc(prev.name_ar)}</a>
                <a class="btn btn-ghost" href="#/categories">${actionIcon("grid", 42)}كل التصنيفات</a>
                <a class="btn btn-ghost" href="#/category/${esc(next.slug)}">${esc(next.name_ar)}${actionIcon("next", 42)}</a>`; })()}
    </nav>
    <div class="chip-row" aria-label="فلترة سريعة بالنوع داخل التصنيف">
      <a class="chip${!type ? " is-active" : ""}" href="#/category/${esc(slug)}">${actionIcon("layers", 40)}كل الأنواع</a>
      ${Object.entries(TYPE_LABELS).map(([k, v]) => {
        const n = DB.records.filter((r) => r.categories.includes(slug) && r.type === k).length;
        return n ? `<a class="chip${type === k ? " is-active" : ""}" href="#/category/${esc(slug)}?type=${k}">${typeIcon(k, 40)}${v} <strong>${n}</strong></a>` : "";
      }).join("")}
    </div>
    <form id="cat-filter" class="search-box compact">
    <div class="filter-grid">
        <label>حالة التحقق<select name="status"><option value="">كل الحالات</option>
          ${Object.entries(STATUS_GROUPS).map(([k, v]) => `<option value="${k}"${k === status ? " selected" : ""}>${v.label}</option>`).join("")}</select></label>
        <label>النوع<select name="type"><option value="">كل الأنواع</option>
          ${Object.entries(TYPE_LABELS).map(([k, v]) => `<option value="${k}"${k === type ? " selected" : ""}>${v}</option>`).join("")}</select></label>
      </div>
      <div class="search-actions"><button type="submit" class="btn btn-primary">${actionIcon("filter", 42, "cream")}تطبيق الفلتر</button>
      <a class="btn btn-ghost" href="#/category/${esc(slug)}">${actionIcon("reset", 42)}تصفير</a></div>
    </form>
    ${totalInCat === 0
      ? emptyState("لا سجلات في هذا التصنيف بعد", "التصنيف محفوظ في البنية بانتظار سجلات موثّقة — لا نملؤه بمحتوى مخترع.")
      : resultGrid(items)}`;
    document.getElementById("cat-filter").addEventListener("submit", (e) => {
      e.preventDefault();
      const p = new URLSearchParams();
      for (const [k, v] of new FormData(e.target)) if (String(v).trim()) p.set(k, String(v));
      location.hash = `#/category/${slug}${p.toString() ? "?" + p : ""}`;
      route();
    });
    bindShowMore(render);
  };
  render();
}

function listSection(title, items) {
  if (!items?.length) return "";
  return `<section class="detail-block"><h2>${esc(title)}</h2><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`;
}

function recordPage(id) {
  const rec = DB.byId.get(id);
  if (!rec) { app.innerHTML = emptyState("سجل غير موجود", `لا سجل بالمعرّف ${id} في القاعدة الحالية.`); return; }
  recent.push(id);
  const catName = DB.categoryNames[rec.primary_category] || rec.primary_category;
  const related = (rec.related_ids || []).map((x) => DB.byId.get(x)).filter(Boolean).slice(0, 8);
  const fbRefs = (rec.facebook_refs || []).map((f) => `
    <li><a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">مرجع فيسبوك</a>
      ${f.author ? `— ${esc(f.author)}` : ""} ${f.date ? `<span dir="ltr">${esc(f.date)}</span>` : ""}</li>`).join("");
  const tagChips = (rec.tags || []).map((t) =>
    `<a class="chip chip-small" href="#/search?tag=${encodeURIComponent(t)}">${actionIcon("tag", 38)}${esc(t)}</a>`).join("");
  const catChips = (rec.categories || []).map((c) =>
    `<a class="chip chip-small" href="#/category/${esc(c)}">${categoryIcon(c, 38, `تصنيف ${DB.categoryNames[c] || c}`)}${esc(DB.categoryNames[c] || c)}</a>`).join("");

  app.innerHTML = `
  <a class="back-link" href="#/category/${esc(rec.primary_category)}">${actionIcon("back", 42)}رجوع لتصنيف ${esc(catName)}</a>
  <nav class="breadcrumb" aria-label="مسار التنقل">
    <a href="#/">${actionIcon("home", 36)}الرئيسية</a><span aria-hidden="true">‹</span>
    <a href="#/category/${esc(rec.primary_category)}">${categoryIcon(rec.primary_category, 36, `تصنيف ${catName}`)}${esc(catName)}</a><span aria-hidden="true">‹</span>
    <span aria-current="page"><bdi>${esc(rec.name)}</bdi></span>
  </nav>
  <article class="record-detail" style="--cat:${categoryColor(rec.primary_category)}">
    ${recordArt(rec, { large: true })}
    <div class="card-top">${statusBadge(rec)}${typeBadge(rec)}
      <span class="card-id" dir="ltr">${esc(rec.id)}</span>${favButton(rec)}</div>
    <h1 class="page-title"><bdi>${esc(rec.name)}</bdi></h1>
    <p class="status-detail"><strong>حالة التحقق بدقة:</strong> ${esc(statusDetail(rec.verification_status))}
      · تاريخ المراجعة <span dir="ltr">${esc(rec.review_date)}</span></p>
    ${rec.verification_notes ? `<p class="verify-notes">${esc(rec.verification_notes)}</p>` : ""}
    <div class="record-actions" aria-label="إجراءات سريعة">
      ${rec.execution_prompt ? `<button type="button" class="btn copy-prompt-btn" data-copy-prompt="${esc(rec.id)}">${actionIcon("copy", 42, "cream")}نسخ البرومبت<span class="btn-ext" aria-hidden="true">↗</span></button>` : ""}
      ${(rec.facebook_refs || []).filter((f) => f && f.url).slice(0, 1).map((f) =>
        `<a class="source-btn source-btn-post" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${actionIcon("post", 42, "cream")}منشور صاحب المهارة<span class="btn-ext" aria-hidden="true">↗</span></a>`).join("")}
      ${rec.official_source
        ? `<a class="source-btn source-btn-official" href="${esc(rec.official_source)}" target="_blank" rel="noopener noreferrer">${actionIcon("official", 42, "cream")}المصدر الرسمي<span class="btn-ext" aria-hidden="true">↗</span></a>`
        : `<span class="source-none">${actionIcon("official", 42, "gold")}لا مصدر رسمي موثّق بعد</span>`}
    </div>
    <section class="detail-block source-block"><h2>روابط العنصر ومصدره</h2>
      ${sourceButtons(rec)}
      <p class="honest-note">المحتوى المستخرج معروض هنا في الموقع، والأزرار تفتح المصدر الرسمي ومنشور صاحب المهارة الأصلي في تبويب جديد.</p></section>
    ${executionPromptBlock(rec)}
    <section class="detail-block"><h2>الوصف — ملخص معرفي</h2><p>${esc(rec.description)}</p></section>
    ${listSection("القدرات", rec.capabilities)}
    ${listSection("التطبيقات العملية وحالات الاستخدام", rec.practical_applications)}
    ${listSection("المتطلبات والاعتماديات", rec.requirements_dependencies)}
    ${rec.install_or_use ? `<section class="detail-block"><h2>التثبيت أو الاستخدام</h2><p>${esc(rec.install_or_use)}</p></section>` : ""}
    ${listSection("الحدود والتنبيهات", rec.limitations)}
    <section class="detail-block"><h2>المصادر</h2><ul>
      ${rec.official_source
        ? `<li><a href="${esc(rec.official_source)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(rec.official_source)}</a> — مصدر رسمي</li>`
        : `<li>لا مصدر رسمي موثّق بعد لهذا السجل.</li>`}
      ${fbRefs}
    </ul>
    <p class="honest-note">المعروض ملخص معرفي ومصادر فقط؛ نص أي منشور خاص لا يُعرض هنا.</p></section>
    <section class="detail-block"><h2>التصنيفات</h2><div class="chip-row">${catChips}</div></section>
    <section class="detail-block"><h2>الوسوم</h2><div class="chip-row">${tagChips}</div></section>
    ${related.length ? `<section aria-labelledby="rel-h"><h2 id="rel-h" class="section-title">سجلات مرتبطة</h2>
      <div class="record-grid">${related.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div></section>` : ""}
  </article>`;
}

function favoritesPage() {
  const recs = favorites.list().map((id) => DB.byId.get(id)).filter(Boolean);
  app.innerHTML = `<a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية</a>
    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="#/">${actionIcon("home", 36)}الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">المفضلة</span></nav>
    <h1 class="page-title">المفضلة (${recs.length})</h1>
    <p class="honest-note">تُحفظ في متصفحك فقط (localStorage) — لا حساب ولا خادم.</p>
    ${recs.length ? `<div class="record-grid">${recs.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div>
      <div class="more-row"><button type="button" class="btn btn-ghost" id="clear-fav">${actionIcon("reset", 42)}مسح المفضلة كلها</button></div>`
      : emptyState("المفضلة فارغة", "اضغط قلب أي سجل لإضافته هنا.")}`;
  document.getElementById("clear-fav")?.addEventListener("click", () => { favorites.clear(); updateFavCount(); route(); });
}

function recentPage() {
  const recs = recent.list().map((id) => DB.byId.get(id)).filter(Boolean);
  app.innerHTML = `<a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية</a>
    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="#/">${actionIcon("home", 36)}الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">أخيرًا شوهد</span></nav>
    <h1 class="page-title">أخيرًا شوهد (${recs.length})</h1>
    <p class="honest-note">تُحفظ في متصفحك فقط (localStorage)، الأحدث أولًا، بحد أقصى 24 سجلًا.</p>
    ${recs.length ? `<div class="record-grid">${recs.map((r) => recordCard(r, { categoryNames: DB.categoryNames })).join("")}</div>
      <div class="more-row"><button type="button" class="btn btn-ghost" id="clear-recent">${actionIcon("reset", 42)}مسح السجل</button></div>`
      : emptyState("لا شيء شوهد بعد", "افتح أي سجل وسيظهر هنا.")}`;
  document.getElementById("clear-recent")?.addEventListener("click", () => { recent.clear(); route(); });
}

function categoriesPage() {
  app.innerHTML = `<a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية</a>
    <h1 class="page-title">كل التصنيفات (${DB.mainCategories.length})</h1>
    <div class="category-grid">
      ${DB.mainCategories.map((c) => categoryCard(c, DB.records.filter((r) => r.categories.includes(c.slug)).length)).join("")}
    </div>`;
}

function inventoryPage() {
  const items = filterRecords(DB.records, {}, DB.categoryNames);
  const render = () => {
    app.innerHTML = `<a class="back-link" href="#/">${actionIcon("back", 42)}رجوع للرئيسية</a>
      <h1 class="page-title">جرد كل السجلات (${items.length})</h1>
      <p class="honest-note">كل سجلات القاعدة الحقيقية مرتبة بالحالة ثم الأحدث — استخدم البحث والفلاتر للتضييق.</p>
      ${resultGrid(items)}`;
    bindShowMore(render);
  };
  render();
}

/* ---------------- التوجيه ---------------- */

const scrollPositions = new Map();
let currentHash = null;

function route() {
  if (!DB) return;
  const hash = location.hash || "#/";
  if (currentHash && currentHash !== hash) {
    scrollPositions.set(currentHash, window.scrollY || 0);
  }
  const render = () => {
    shownCount = PAGE_SIZE;
    const raw = hash.replace(/^#\/?/, "");
    const [pathPart, queryPart = ""] = raw.split("?");
    const params = new URLSearchParams(queryPart);
    const [page, arg] = pathPart.split("/");
    let activePage = page || "home", activeCategory = "";
    if (!page) homePage();
    else if (page === "search") searchPage(params);
    else if (page === "categories") categoriesPage();
    else if (page === "inventory") inventoryPage();
    else if (page === "category" && arg) { activeCategory = decodeURIComponent(arg); activePage = "categories"; categoryPage(activeCategory, params); }
    else if (page === "record" && arg) { activePage = "inventory"; recordPage(decodeURIComponent(arg)); }
    else if (page === "favorites") favoritesPage();
    else if (page === "recent") recentPage();
    else app.innerHTML = emptyState("صفحة غير موجودة", "ارجع للرئيسية من الشعار أعلى الصفحة.");
    renderChrome(activePage, activeCategory);
    updateFavCount();
    window.scrollTo(0, scrollPositions.get(hash) || 0);
  };
  const reduced = typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof document.startViewTransition === "function" && !reduced && currentHash !== hash) {
    document.startViewTransition(render); // انتقال 140–180ms في CSS
  } else {
    render(); // fallback فوري بلا انتقال
    app.classList.remove("page-enter");
    void app.offsetWidth;
    app.classList.add("page-enter");
  }
  currentHash = hash;
}

document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest("[data-copy-prompt]");
  if (copyBtn?.dataset?.copyPrompt) {
    const block = copyBtn.closest(".prompt-block") || document.querySelector(".prompt-block");
    const area = block?.querySelector(".execution-prompt");
    const status = block?.querySelector(".copy-status");
    if (!area) return;
    try {
      await navigator.clipboard.writeText(area.value);
      if (status) status.textContent = "اتنسخ البرومبت كاملًا.";
    } catch {
      area.focus(); area.select();
      const ok = document.execCommand?.("copy");
      if (status) status.textContent = ok ? "اتنسخ البرومبت كاملًا." : "البرومبت متحدد؛ انسخه يدويًا.";
    }
    return;
  }
  const btn = e.target.closest("[data-fav]");
  if (!btn) return;
  const on = favorites.toggle(btn.dataset.fav);
  btn.classList.toggle("is-on", on);
  btn.setAttribute("aria-pressed", String(on));
  btn.querySelector("path")?.setAttribute("fill", on ? "currentColor" : "none");
  updateFavCount();
  if (location.hash.startsWith("#/favorites")) route();
});

window.addEventListener("hashchange", route);

loadData()
  .then((db) => { DB = db; route(); })
  .catch((err) => {
    app.innerHTML = `<div class="empty"><h2>تعذّر تحميل البيانات</h2><p>${esc(err.message)}</p>
      <p>شغّل خادمًا محليًا من مجلد الهدف كما في README ثم أعد التحميل — فتح الملف مباشرة (file://) لا يسمح بجلب JSON.</p></div>`;
  });
