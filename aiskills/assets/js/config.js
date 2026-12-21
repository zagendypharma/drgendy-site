// config.js — هوية بصرية وتصنيفات وحالات (بيانات عرض فقط، بلا منطق بحث أو تخزين)
// الألوان والأيقونات من هوية Gemini الموثّقة في hidden_files/gemini-identity.md

export const CATEGORY_META = {
  "01_AI_LEARNING":            { color: "#0B6E5C", icon: '<path d="M2.5 9 12 4l9.5 5L12 14Z"/><path d="M6 11.4V16c0 1.8 12 1.8 12 0v-4.6"/><path d="M21.5 9v5.5"/>' },
  "02_AI_AGENTS":              { color: "#084D6B", icon: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="3.4" r="1.3"/><circle cx="8.8" cy="13" r="1.2" fill="currentColor"/><circle cx="15.2" cy="13" r="1.2" fill="currentColor"/><path d="M9 16.4h6"/>' },
  "03_AI_SKILLS":              { color: "#1D5FD6", icon: '<path d="M9.5 18h5M10.2 21h3.6"/><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.1-1.1 2.1h-4.8c-.1-1-.4-1.6-1.1-2.1A6 6 0 0 1 12 3Z"/>' },
  "04_CONNECTORS":             { color: "#0F766E", icon: '<path d="M9 2.8v5M6 2.8v4.2a3 3 0 0 0 6 0V2.8"/><path d="M9 12v2.5a5 5 0 0 0 5 5h.5"/><path d="M17.5 14.5v6M15 17h5"/>' },
  "05_PLUGINS":                { color: "#6D4C3D", icon: '<path d="M10 3h4v2.6a2.4 2.4 0 1 0 3 2.3V10h3v4h-3.1a2.4 2.4 0 1 1-2.9 3V21h-4v-3.9a2.4 2.4 0 1 0-2.9-3H4v-4h3V7.9A2.4 2.4 0 1 0 10 5.6Z"/>' },
  "06_VIDEO_PRODUCTION":       { color: "#B45309", icon: '<rect x="3" y="9.5" width="18" height="10.5" rx="2"/><path d="m3.8 9.5 1.7-4.6L20.6 7l-.7 2.5M8.2 5.5l2.3 3.2M13.2 6.4l2.3 3"/><path d="m10.5 12.3 4.5 2.7-4.5 2.7Z" fill="currentColor"/>' },
  "07_MOTION_GRAPHICS":        { color: "#C78A14", icon: '<path d="M3.5 19.5C7 7 15 17 20 5"/><circle cx="3.5" cy="19.5" r="2"/><circle cx="20" cy="5" r="2"/><path d="m10.8 9.2 4.7 2.8-4.7 2.8Z" fill="currentColor"/>' },
  "08_IMAGE_GENERATION":       { color: "#1E6B7B", icon: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.4" cy="9" r="1.9"/><path d="m4 18 5-5 3.6 3.6L15.5 13l4.5 4.5"/>' },
  "09_AUDIO_AND_VOICE":        { color: "#2E5A88", icon: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>' },
  "10_SOFTWARE_DEVELOPMENT":   { color: "#1B4965", icon: '<path d="m8 6-5 6 5 6M16 6l5 6-5 6M13.5 3.5l-3 17"/>' },
  "11_DATA_ANALYSIS":          { color: "#2B6CB0", icon: '<path d="M4 20.5h16"/><path d="M6.5 20v-6M11 20V6M15.5 20v-9" stroke-width="3.2"/>' },
  "12_BUSINESS_AUTOMATION":    { color: "#7C5821", icon: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.4 5.4l2.4 2.4M16.2 16.2l2.4 2.4M18.6 5.4l-2.4 2.4M7.8 16.2l-2.4 2.4"/>' },
  "13_MEDICAL_AI":             { color: "#0E7C66", icon: '<path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5Z"/>' },
  "14_CONTENT_CREATION":       { color: "#B84A39", icon: '<path d="M5 20.5 6.2 15 16.8 4.4a2.3 2.3 0 0 1 3.2 3.2L9.4 18.2Z"/><path d="m14.8 6.4 3 3M4 21.5h16"/>' },
  "15_KNOWLEDGE_MANAGEMENT":   { color: "#3B5998", icon: '<path d="M5 3.5h13A2.5 2.5 0 0 1 20.5 6v14.5H7A2.5 2.5 0 0 1 4.5 18Z"/><path d="M4.5 18A2.5 2.5 0 0 1 7 15.5h13.5M8.5 8h8"/>' },
  "16_SECURITY_AND_PRIVACY":   { color: "#1F4E5F", icon: '<path d="M12 2.8 19 5.2v5.6c0 4.9-3 8.5-7 10.4-4-1.9-7-5.5-7-10.4V5.2Z"/><path d="m8.8 11.8 2.2 2.2 4.2-4.4"/>' },
  "17_EMERGING_TECHNOLOGIES":  { color: "#9A6B16", icon: '<path d="M12 21c4.5-2.5 7-7 7-12.5V4l-4.5.5C9.5 5.2 5.8 8.7 5 13.5L3 18l3.5-.8C8.2 18.8 10 20 12 21Z"/><circle cx="14.5" cy="9.5" r="2"/><path d="M6.5 17.5c-1.8.3-3 1.5-3.5 3.5 2-.5 3.2-1.7 3.5-3.5Z"/>' },
  "18_WORKFLOWS_AND_TUTORIALS":{ color: "#3F6212", icon: '<circle cx="6" cy="5" r="2.6"/><circle cx="18" cy="12" r="2.6"/><circle cx="6" cy="19" r="2.6"/><path d="M8.4 6.2 15.6 10.6M15.6 13.4 8.4 17.8"/>' },
};

// مجموعات حالة التحقق الأربع المعروضة (الشارات)، مع ترجمة دقيقة لكل قيمة خام في البيانات
export const STATUS_GROUPS = {
  ready:    { label: "جاهز",        className: "st-ready" },
  existing: { label: "موجود أصلًا", className: "st-existing" },
  pending:  { label: "قيد التحقق",  className: "st-pending" },
  unverified: { label: "بلا مصدر رسمي مؤكد", className: "st-pending" },
  rejected: { label: "مرفوض",       className: "st-rejected" },
};

export function statusGroup(verificationStatus) {
  const s = String(verificationStatus || "");
  if (s.startsWith("verified_official_source")) return "ready";
  if (s === "verified_already_available") return "existing";
  if (s === "rejected_after_review") return "rejected";
  if (s.startsWith("official_source_not_found") || s.startsWith("official_source_unreachable")) return "unverified";
  return "pending"; // pending_verification / publisher_claim_unverified / verified_against_post…
}

export function statusDetail(verificationStatus) {
  const s = String(verificationStatus || "");
  if (s.startsWith("verified_official_source")) return `موثّق من مصدر رسمي — فُحص ${s.slice(-10)}`;
  if (s === "verified_already_available") return "موجود أصلًا في مكتبة الدكتور — موثّق";
  if (s === "rejected_after_review") return "مرفوض بعد المراجعة — لا يُعتمد";
  if (s.startsWith("official_source_not_found")) return `فُحص ${s.slice(-10)} ولم يُعثر على مصدر رسمي مؤكد — لا يُعامل كموثّق`;
  if (s.startsWith("official_source_unreachable")) return `تعذّر الوصول للمصدر الرسمي عند فحص ${s.slice(-10)} — لا يُعامل كموثّق`;
  if (s === "pending_verification") return "قيد التحقق — لم يُحسم بعد";
  if (s === "publisher_claim_unverified") return "ادعاء ناشر غير موثّق من مصدر رسمي بعد";
  if (s.startsWith("verified_against_post")) return "مراجَع مقابل المنشور الأصلي (28 نوفمبر 2026) — المصدر الرسمي لم يُفحص بعد";
  return s;
}

export const TYPE_LABELS = {
  skill: "مهارة",
  connector: "كونّكتور",
  plugin: "إضافة",
  agent: "وكيل",
  tool: "أداة",
  workflow: "سير عمل / درس",
};

// أيقونات موحدة بستايل صور الإنفوجرافيك بأمر الدكتور 2026-12-18:
// دائرة زمردي/بترولي متدرجة أو كريمية، رسم أبيض/ذهبي سميك، حد ذهبي، رمز واحد مفهوم.
export const ACTION_ICONS = {
  search:   { label: "بحث", icon: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/>' },
  filter:   { label: "فلترة", icon: '<path d="M3.5 5h17l-6.5 7.5V19l-4 2v-8.5Z"/>' },
  reset:    { label: "تصفير", icon: '<path d="M4.5 9A8.5 8.5 0 1 1 3.6 14"/><path d="M3.5 4v5.5H9"/>' },
  copy:     { label: "نسخ البرومبت", icon: '<rect x="8.5" y="8.5" width="11.5" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>' },
  post:     { label: "منشور صاحب المهارة", icon: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>' },
  official: { label: "المصدر الرسمي", icon: '<path d="M6 3.5h12.5V20H8A2.5 2.5 0 0 1 5.5 17.5v-12A2 2 0 0 1 6 3.5Z"/><path d="M5.5 17.5A2.5 2.5 0 0 1 8 15h10.5"/><path d="m9.5 9.5 1.8 1.8 3.4-3.6"/>' },
  home:     { label: "الرئيسية", icon: '<path d="m3 11 9-8 9 8"/><path d="M5.5 9.3V21h13V9.3"/><path d="M9.5 21v-6h5v6"/>' },
  grid:     { label: "كل التصنيفات", icon: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>' },
  heart:    { label: "المفضلة", icon: '<path d="M12 20.5S4.7 16 2.6 11.9C1.2 9.2 2.9 5.8 6 5.8c1.9 0 3.2 1 4 2.2h4c.8-1.2 2.1-2.2 4-2.2 3.1 0 4.8 3.4 3.4 6.1C19.3 16 12 20.5 12 20.5Z"/>' },
  list:     { label: "جرد كل السجلات", icon: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.4" fill="currentColor"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor"/><circle cx="4.5" cy="18" r="1.4" fill="currentColor"/>' },
  recent:   { label: "أخيرًا شوهد", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
  check:    { label: "جاهز وموثّق", icon: '<path d="m4.5 12.5 5 5 10-11"/>' },
  archive:  { label: "موجود أصلًا", icon: '<rect x="3" y="4.5" width="18" height="5" rx="1.5"/><path d="M5 9.5V20h14V9.5M10 14h4"/>' },
  pending:  { label: "قيد التحقق", icon: '<path d="M6 3h12M6 21h12M7.5 3c0 5 9 5 9 9s-9 4-9 9M16.5 3c0 5-9 5-9 9"/>' },
  rejected: { label: "مرفوض", icon: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>' },
  tag:      { label: "وسم", icon: '<path d="M3.5 12V4.5A1 1 0 0 1 4.5 3.5H12l8.5 8.5-7.5 7.5Z"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>' },
  back:     { label: "رجوع", icon: '<path d="M4 12h16M13 5l7 7-7 7"/>' },
  next:     { label: "التالي", icon: '<path d="M20 12H4M11 5l-7 7 7 7"/>' },
  external: { label: "رابط خارجي", icon: '<path d="M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/><path d="M14 3h7v7M21 3l-9 9"/>' },
  cursor:   { label: "افتح العنصر", icon: '<path d="M6 3.5 19 12l-6.5 1.2L15.5 20l-3 1.5-3-6.8L6 18Z"/>' },
  layers:   { label: "الأنواع", icon: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3.5 13 8.5 4.7 8.5-4.7M3.5 17.5 12 22l8.5-4.5"/>' },
  globe:    { label: "عنوان الموقع على الويب", icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 3.9 5.6 3.9 9S14.6 18.5 12 21c-2.6-2.5-3.9-5.6-3.9-9S9.4 5.5 12 3Z"/>' },
};
export const STATUS_ICONS = { ready: "check", existing: "archive", pending: "pending", unverified: "pending", rejected: "rejected" };

// أيقونة مميزة لكل نوع عنصر — تُقرأ بالرؤية قبل النص (توجيه الدكتور 2026-12-18)
export const TYPE_ICONS = {
  skill:     '<path d="M9.5 18h5M10.2 21h3.6"/><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.1-1.1 2.1h-4.8c-.1-1-.4-1.6-1.1-2.1A6 6 0 0 1 12 3Z"/>',
  connector: '<path d="M9 2.8v5M6 2.8v4.2a3 3 0 0 0 6 0V2.8"/><path d="M9 12v2.5a5 5 0 0 0 5 5h.5"/><path d="M17.5 14.5v6M15 17h5"/>',
  plugin:    '<path d="M10 3h4v2.6a2.4 2.4 0 1 0 3 2.3V10h3v4h-3.1a2.4 2.4 0 1 1-2.9 3V21h-4v-3.9a2.4 2.4 0 1 0-2.9-3H4v-4h3V7.9A2.4 2.4 0 1 0 10 5.6Z"/>',
  agent:     '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="3.4" r="1.3"/><circle cx="8.8" cy="13" r="1.2" fill="currentColor"/><circle cx="15.2" cy="13" r="1.2" fill="currentColor"/><path d="M9 16.4h6"/>',
  tool:      '<path d="M14.6 6.2a4.6 4.6 0 0 0-6.1 6.1L3 17.8a2.1 2.1 0 1 0 3 3l5.5-5.5a4.6 4.6 0 0 0 6.1-6.1L14 12.8l-2.8-2.8Z"/><path d="m16.5 3.5 4 4M18.5 2.8l2.7 2.7-1.6 1.6-2.7-2.7Z"/>',
  workflow:  '<circle cx="6" cy="5" r="2.6"/><circle cx="18" cy="12" r="2.6"/><circle cx="6" cy="19" r="2.6"/><path d="M8.4 6.2 15.6 10.6M15.6 13.4 8.4 17.8"/>',
};

export const DATA_FILES = ["skills", "connectors", "plugins", "agents", "tools", "workflows"];
