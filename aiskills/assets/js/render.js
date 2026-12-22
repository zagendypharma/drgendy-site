// render.js — عرض فقط: بطاقات وشارات ومواضع رسوم (لا بحث ولا تخزين هنا)
import { CATEGORY_META, STATUS_GROUPS, TYPE_LABELS, TYPE_ICONS, ACTION_ICONS, STATUS_ICONS, statusGroup } from "./config.js";
import { favorites } from "./store.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// شارة أيقونة موحدة بستايل الإنفوجرافيك: دائرة متدرجة، حد ذهبي، ظل ناعم،
// رسم سميك أبيض/ذهبي، واسم عربي لقارئ الشاشة (role=img + aria-label + title).
export function iconBadge(glyph, label, size = 44, tone = "emerald") {
  const inner = Math.round(size * 0.74);
  return `<span class="icon-badge icon-badge-${tone}" style="width:${size}px;height:${size}px" role="img" aria-label="${esc(label)}" title="${esc(label)}"><svg viewBox="0 0 24 24" width="${inner}" height="${inner}" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><title>${esc(label)}</title>${glyph}</svg></span>`;
}
export function categoryIcon(slug, size = 44, label = "") {
  const meta = CATEGORY_META[slug] || { color: "#084D6B", icon: '<circle cx="12" cy="12" r="8"/>' };
  return iconBadge(meta.icon, label || `تصنيف ${slug}`, size, "category");
}
export const categoryColor = (slug) => (CATEGORY_META[slug] || {}).color || "#084D6B";

export function typeIcon(type, size = 44) {
  return iconBadge(TYPE_ICONS[type] || TYPE_ICONS.tool, TYPE_LABELS[type] || type, size,
    type === "plugin" ? "gold" : type === "connector" || type === "workflow" ? "petrol" : "emerald");
}
export function actionIcon(name, size = 34, tone = "emerald") {
  const a = ACTION_ICONS[name] || ACTION_ICONS.cursor;
  return iconBadge(a.icon, a.label, size, tone);
}
export function statusIcon(group, size = 34) {
  return actionIcon(STATUS_ICONS[group] || "pending", size,
    group === "ready" ? "emerald" : group === "rejected" ? "rejected" : (group === "pending" || group === "unverified") ? "gold" : "petrol");
}

/**
 * رسم توضيحي لكل عنصر يُفهم بالرؤية قبل القراءة:
 * لون وأيقونة التصنيف الأساسي + أيقونة النوع + نقطة حالة التحقق،
 * ونقش عقد معرفية موضعه مشتق حتميًا من معرّف السجل (ثابت بين الزيارات).
 * موضع دمج لاحق: رسوم Antigravity/Gemini لكل عنصر تحل محل هذا الـSVG
 * داخل .card-art دون تغيير بنية البطاقة.
 */
export function recordArt(rec, { large = false } = {}) {
  const color = categoryColor(rec.primary_category);
  const group = statusGroup(rec.verification_status);
  const statusColor = { ready: "#0A6354", existing: "#07445F", pending: "#B87D12", unverified: "#8A6D1F", rejected: "#B84A39" }[group];
  return `<div class="card-art${large ? " card-art-large" : ""}" style="--cat:${color}" data-art-for="${esc(rec.id)}" data-art-type="${esc(rec.type)}" data-art-status="${group}">
    <img class="card-art-img" src="assets/img/categories/${esc(rec.primary_category)}.svg" alt=""
      width="640" height="400" loading="lazy" decoding="async">
    <span class="art-type-icon">${typeIcon(rec.type, large ? 80 : 66)}</span>
    <span class="art-status-dot" style="background:${statusColor}" role="img" aria-label="حالة التحقق: ${esc(STATUS_GROUPS[group].label)}" title="${esc(STATUS_GROUPS[group].label)}"></span>
  </div>`;
}

export function statusBadge(rec) {
  const group = statusGroup(rec.verification_status);
  const s = STATUS_GROUPS[group];
  return `<span class="badge ${s.className}">${statusIcon(group, 36)}${s.label}</span>`;
}
export const typeBadge = (rec) => `<span class="badge badge-type"><span class="badge-type-icon">${typeIcon(rec.type, 38)}</span>${esc(TYPE_LABELS[rec.type] || rec.type)}</span>`;

export function favButton(rec) {
  const on = favorites.has(rec.id);
  return `<button type="button" class="fav-btn${on ? " is-on" : ""}" data-fav="${esc(rec.id)}"
    aria-pressed="${on}" aria-label="${on ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}: ${esc(rec.name)}"
    title="${on ? "في المفضلة" : "أضف للمفضلة"}">
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d="M12 20.5S4.7 16 2.6 11.9C1.2 9.2 2.9 5.8 6 5.8c1.9 0 3.2 1 4 2.2h4c.8-1.2 2.1-2.2 4-2.2 3.1 0 4.8 3.4 3.4 6.1C19.3 16 12 20.5 12 20.5Z"
        fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
    </svg></button>`;
}


/**
 * أزرار المصادر بأمر الدكتور 2026-12-18: المحتوى المستخرج يبقى في الموقع،
 * ومعه زر للمصدر الرسمي وزر لكل منشور فيسبوك أصلي استُخرج منه العنصر.
 * compact=true للبطاقة (أول منشور فقط بلا ازدحام)، وكاملًا في صفحة التفاصيل.
 */
export function sourceButtons(rec, { compact = false } = {}) {
  const refs = (rec.facebook_refs || []).filter((f) => f && f.url);
  const shown = compact ? refs.slice(0, 1) : refs;
  const official = compact ? "" : (rec.official_source
    ? `<a class="source-btn source-btn-official" href="${esc(rec.official_source)}" target="_blank" rel="noopener noreferrer">${actionIcon("official", 42, "cream")}رابط المهارة/المصدر الرسمي<span class="btn-ext" aria-hidden="true">↗</span></a>`
    : `<span class="source-none">${actionIcon("official", 42, "gold")}لا مصدر رسمي مؤكد</span>`);
  const posts = shown.map((f, i) => {
    const who = f.author ? ` — ${esc(f.author)}` : "";
    const when = f.date ? ` · ${esc(f.date)}` : "";
    const label = compact ? "منشور صاحب المهارة"
      : `منشور صاحب المهارة${refs.length > 1 ? ` ${i + 1}` : ""}${who}${when}`;
    return `<a class="source-btn source-btn-post" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${actionIcon("post", 42, "cream")}${label}<span class="btn-ext" aria-hidden="true">↗</span></a>`;
  }).join("");
  if (!official && !posts) return "";
  return `<div class="source-actions${compact ? " source-actions-compact" : ""}">${official}${posts}</div>`;
}

/**
 * برومبت التنفيذ الكامل بأمر الدكتور 2026-12-18: نص عربي منظم مولّد من
 * حقول السجل الحقيقية، مع زر نسخ يعمل عند أي وكيل مباشرة.
 */
export function executionPromptBlock(rec) {
  if (!rec.execution_prompt) return "";
  return `<section class="detail-block prompt-block">
    <div class="prompt-head">
      <h2>برومبت التنفيذ الكامل</h2>
      <button type="button" class="btn btn-primary copy-prompt-btn" data-copy-prompt="${esc(rec.id)}">${actionIcon("copy", 42, "cream")}نسخ البرومبت<span class="btn-ext" aria-hidden="true">↗</span></button>
    </div>
    <p class="honest-note">انسخه لأي وكيل، واملأ المتغيرات بين القوسين. حالة التحقق وقيود السلامة مكتوبة داخل البرومبت نفسه.${rec.prompt_quality === "generic_flagged" ? " ⚠ هذا برومبت عام مُعلَّم: لا يكفي وحده للتنفيذ حتى تُحدَّد المدخلات ويُتحقق من المصدر." : ""}</p>
    <textarea class="execution-prompt" readonly rows="18" aria-label="برومبت تنفيذ ${esc(rec.name)}">${esc(rec.execution_prompt)}</textarea>
    <p class="copy-status" role="status" aria-live="polite"></p>
  </section>`;
}

/**
 * مقتطف بطاقة آمن الاتجاه: قصّ عند حد كلمة (لا وسط كلمة لاتينية/عربية)،
 * بلا علامات ترقيم معلّقة قبل «…»، وبلا كسر أزواج surrogate.
 * الاتجاه يُفرض RTL صراحة في القالب (bdi dir="rtl") لأن وصفًا يبدأ
 * بلاتيني (مثل VoiceTut) كان يجعل bdi التلقائي LTR فيقلب ترتيب النص.
 */
export function excerpt(text, limit = 220) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  const chars = Array.from(clean);
  if (chars.length <= limit) return clean;
  let cut = chars.slice(0, limit).join("");
  const boundary = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("،"), cut.lastIndexOf("؛"));
  // حد كلمة معقول فقط؛ وإلا (رمز لاتيني طويل بلا مسافات) قصّ صلب عند الحد
  if (boundary >= Math.floor(limit * 0.6)) cut = cut.slice(0, boundary);
  cut = cut.replace(/[\s،؛:,.!?؟/\\|()[\]{}"'«»\-–—]+$/u, "");
  return `${cut}…`;
}

export function recordCard(rec, { categoryNames = {}, reasons = [] } = {}) {
  const color = categoryColor(rec.primary_category);
  const catName = categoryNames[rec.primary_category] || rec.primary_category;
  const source = rec.official_source
    ? `<span class="card-source">مصدر رسمي موثّق</span>`
    : `<span class="card-source is-muted">بلا مصدر رسمي مؤكد</span>`;
  const why = reasons.length
    ? `<p class="why"><strong>ليه ظهر؟</strong> ${reasons.map(esc).join(" · ")}</p>` : "";
  return `<article class="record-card" style="--cat:${color}">
    ${recordArt(rec)}
    <div class="card-top">${statusBadge(rec)}${typeBadge(rec)}${favButton(rec)}</div>
    <h3 class="card-title"><a href="#/record/${esc(rec.id)}"><bdi>${esc(rec.name)}</bdi></a></h3>
    <p class="card-excerpt"><bdi dir="rtl">${esc(excerpt(rec.description))}</bdi></p>
    <p class="card-cat"><span class="cat-dot" aria-hidden="true"></span>${esc(catName)}
      <span class="card-id" dir="ltr">${esc(rec.id)}</span></p>
    ${why}
    <div class="card-foot">${source}
      <a class="open-link" href="#/record/${esc(rec.id)}">${actionIcon("cursor", 40)}افتح السجل</a></div>
    ${sourceButtons(rec, { compact: true })}
  </article>`;
}

export function categoryCard(cat, count) {
  const color = categoryColor(cat.slug);
  return `<a class="category-card" style="--cat:${color}" href="#/category/${esc(cat.slug)}"
      aria-label="فتح تصنيف ${esc(cat.name_ar)} — ${count} سجل">
    <div class="cat-art" data-art-category="${esc(cat.slug)}">
      <img class="cat-thumb" src="assets/img/categories/${esc(cat.slug)}.svg"
        alt="رسم توضيحي لتصنيف ${esc(cat.name_ar)}" width="640" height="400" loading="lazy" decoding="async">
      <span class="cat-icon">${categoryIcon(cat.slug, 80, `تصنيف ${cat.name_ar}`)}</span>
      <span class="cat-count-badge"><strong>${count}</strong> سجل</span>
    </div>
    <h3>${esc(cat.name_ar)}</h3>
    <span class="cat-open">${actionIcon("cursor", 40, "cream")}فتح التصنيف</span>
  </a>`;
}

/**
 * موضع رسم Gemini التوليدي لاحقًا: عنصر placeholder أنيق بنفس الهوية.
 * الاستبدال لاحقًا: ضع <img> داخل figure[data-gemini-slot] دون تغيير البنية حوله.
 */
export function generativeSlot(kind, title, description) {
  const slotImg = kind === "hero"
    ? `<img class="gen-img" src="assets/img/hero.svg" alt="${esc(title)}" width="800" height="500" loading="eager" fetchpriority="high" decoding="async">`
    : `<img class="gen-img" src="assets/img/categories/${kind === "video" ? "06_VIDEO_PRODUCTION" : "13_MEDICAL_AI"}.svg" alt="${esc(title)}" width="640" height="400" loading="lazy" decoding="async">`;
  return `<figure class="gen-slot gen-${kind}" data-gemini-slot="${kind}">
    ${slotImg}
    <figcaption><strong>${esc(title)}</strong><span>${esc(description)}</span></figcaption>
  </figure>`;
}

export function emptyState(title, hint = "") {
  return `<div class="empty"><h3>${esc(title)}</h3>${hint ? `<p>${esc(hint)}</p>` : ""}</div>`;
}
