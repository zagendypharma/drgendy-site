// config.js — هوية بصرية وتصنيفات وحالات (بيانات عرض فقط، بلا منطق بحث أو تخزين)
// الألوان والأيقونات من هوية Gemini الموثّقة في hidden_files/gemini-identity.md

export const CATEGORY_META = {
  "01_AI_LEARNING":            { color: "#0B6E5C", icon: '<path d="M2 9 12 4l10 5-10 5Z"/><path d="M6 11.5V16c0 1.7 12 1.7 12 0v-4.5"/><path d="M22 9v5"/>' },
  "02_AI_AGENTS":              { color: "#084D6B", icon: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>' },
  "03_AI_SKILLS":              { color: "#1D5FD6", icon: '<path d="m12 2.8 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7Z"/>' },
  "04_CONNECTORS":             { color: "#0F766E", icon: '<path d="M8 3v5M5 3v4a3 3 0 0 0 6 0V3"/><path d="M8 11v4a4 4 0 0 0 8 0v-1"/><path d="M16 6v5M13.5 6h5v3a2.5 2.5 0 0 1-5 0Z"/>' },
  "05_PLUGINS":                { color: "#6D4C3D", icon: '<path d="M10 3h4v3a2.5 2.5 0 1 0 3 2.4V10h3v4h-3.2A2.5 2.5 0 1 1 14 17v4h-4v-4a2.5 2.5 0 1 0-2.8-3H4v-4h3V8.4A2.5 2.5 0 1 0 10 6Z"/>' },
  "06_VIDEO_PRODUCTION":       { color: "#B45309", icon: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="m3.5 9 1.8-4.5L21 7l-.8 2.4M8 5.4l2.4 3M13 6.2l2.4 2.8M9 12.5v4.5M9 14.8h6"/>' },
  "07_MOTION_GRAPHICS":        { color: "#C78A14", icon: '<path d="M4 20C8 6 16 18 20 4"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="4" r="2"/><circle cx="12" cy="12" r="1.6"/>' },
  "08_IMAGE_GENERATION":       { color: "#1E6B7B", icon: '<rect x="3" y="4" width="15" height="15" rx="2"/><circle cx="8" cy="9" r="1.8"/><path d="m3 17 5-5 3.5 3.5L15 12l3 3M16.5 20.5 21 16l-2.2-2.2-4.5 4.5-.8 3Z"/>' },
  "09_AUDIO_AND_VOICE":        { color: "#2E5A88", icon: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>' },
  "10_SOFTWARE_DEVELOPMENT":   { color: "#1B4965", icon: '<path d="M8 4c-2.5 0-3 1.2-3 3.5v2C5 11 4.4 12 3 12c1.4 0 2 1 2 2.5v2C5 18.8 5.5 20 8 20M16 4c2.5 0 3 1.2 3 3.5v2c0 1.5.6 2.5 2 2.5-1.4 0-2 1-2 2.5v2c0 2.3-.5 3.5-3 3.5"/>' },
  "11_DATA_ANALYSIS":          { color: "#2B6CB0", icon: '<path d="M4 20V10M9.5 20V4M15 20v-8"/><circle cx="16.5" cy="15.5" r="4.5"/><path d="m20 19 2.2 2.2"/>' },
  "12_BUSINESS_AUTOMATION":    { color: "#7C5821", icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7.5 9 1.6 1.6L12.5 7M7.5 15.5l1.6 1.6 3.4-3.6M15.5 9.5H18M15.5 16H18"/>' },
  "13_MEDICAL_AI":             { color: "#0E7C66", icon: '<path d="M10 3h4v5h5v4h-5v5h-4v-5H5V8h5Z"/><rect x="13.5" y="16.5" width="8" height="3.6" rx="1.8" transform="rotate(-35 17.5 18.3)"/>' },
  "14_CONTENT_CREATION":       { color: "#B84A39", icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7.5 8h9M7.5 12h9M7.5 16h5.5"/>' },
  "15_KNOWLEDGE_MANAGEMENT":   { color: "#3B5998", icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 6h4M10 12h4M10 18h4"/>' },
  "16_SECURITY_AND_PRIVACY":   { color: "#1F4E5F", icon: '<path d="M12 3l7 2.5V11c0 4.8-3 8.3-7 10-4-1.7-7-5.2-7-10V5.5Z"/><rect x="9" y="10.5" width="6" height="5" rx="1"/><path d="M10.5 10.5V9a1.5 1.5 0 0 1 3 0v1.5"/>' },
  "17_EMERGING_TECHNOLOGIES":  { color: "#9A6B16", icon: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/><circle cx="12" cy="12" r="1"/>' },
  "18_WORKFLOWS_AND_TUTORIALS":{ color: "#3F6212", icon: '<circle cx="6" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="6" cy="18.5" r="2.5"/><path d="M11 5.5h9M11 12h9M11 18.5h9"/>' },
};

// مجموعات حالة التحقق الأربع المعروضة (الشارات)، مع ترجمة دقيقة لكل قيمة خام في البيانات
export const STATUS_GROUPS = {
  ready:    { label: "جاهز",        className: "st-ready" },
  existing: { label: "موجود أصلًا", className: "st-existing" },
  pending:  { label: "قيد التحقق",  className: "st-pending" },
  rejected: { label: "مرفوض",       className: "st-rejected" },
};

export function statusGroup(verificationStatus) {
  const s = String(verificationStatus || "");
  if (s.startsWith("verified_official_source")) return "ready";
  if (s === "verified_already_available") return "existing";
  if (s === "rejected_after_review") return "rejected";
  return "pending"; // pending_verification / publisher_claim_unverified / verified_against_post…
}

export function statusDetail(verificationStatus) {
  const s = String(verificationStatus || "");
  if (s.startsWith("verified_official_source")) return "موثّق من مصدر رسمي (18 ديسمبر 2026)";
  if (s === "verified_already_available") return "موجود أصلًا في مكتبة الدكتور — موثّق";
  if (s === "rejected_after_review") return "مرفوض بعد المراجعة — لا يُعتمد";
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

// أيقونة مميزة لكل نوع عنصر — تُقرأ بالرؤية قبل النص (توجيه الدكتور 2026-12-18)
export const TYPE_ICONS = {
  skill:     '<path d="m12 2.8 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7Z"/>',
  connector: '<path d="M8 3v5M5 3v4a3 3 0 0 0 6 0V3"/><path d="M8 11v4a4 4 0 0 0 8 0v-1"/><path d="M16 6v5M13.5 6h5v3a2.5 2.5 0 0 1-5 0Z"/>',
  plugin:    '<path d="M10 3h4v3a2.5 2.5 0 1 0 3 2.4V10h3v4h-3.2A2.5 2.5 0 1 1 14 17v4h-4v-4a2.5 2.5 0 1 0-2.8-3H4v-4h3V8.4A2.5 2.5 0 1 0 10 6Z"/>',
  agent:     '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  tool:      '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3Z"/>',
  workflow:  '<circle cx="6" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="6" cy="18.5" r="2.5"/><path d="M11 5.5h9M11 12h9M11 18.5h9"/>',
};

export const DATA_FILES = ["skills", "connectors", "plugins", "agents", "tools", "workflows"];
