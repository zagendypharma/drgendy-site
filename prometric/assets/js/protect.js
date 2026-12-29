// مسؤولية واحدة: ردع نسخ/تصوير المحتوى على الويب وiPhone.
// تنبيه صادق: المتصفح لا يستطيع منع screenshot منعًا مضمونًا؛ هذه طبقات ردع:
// علامة مائية باسم/بريد المستخدم، إخفاء عند مغادرة التبويب/فقدان التركيز،
// منع النسخ والتحديد وقائمة الزر الأيمن على منطقة المحتوى. المنع الفعلي في
// تطبيق Android عبر FLAG_SECURE.
let watermarkEl = null;
let shieldEl = null;

function ensureEls() {
  if (!watermarkEl) {
    watermarkEl = document.createElement("div");
    watermarkEl.className = "watermark";
    watermarkEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(watermarkEl);
  }
  if (!shieldEl) {
    shieldEl = document.createElement("div");
    shieldEl.className = "content-shield hidden";
    shieldEl.setAttribute("aria-hidden", "true");
    shieldEl.textContent = "المحتوى مخفي أثناء مغادرة الصفحة";
    document.body.appendChild(shieldEl);
  }
}

export function enableContentProtection(userLabel) {
  ensureEls();
  const label = (userLabel || "مستخدم معتمد").trim();
  // علامة مائية مكررة مائلة باسم/بريد صاحب الجلسة.
  watermarkEl.textContent = Array(24).fill(label).join("   •   ");
  watermarkEl.classList.remove("hidden");
  document.body.classList.add("content-protected");

  const root = document.getElementById("stateApproved");
  if (root && !root.dataset.protected) {
    root.dataset.protected = "1";
    root.addEventListener("contextmenu", (e) => e.preventDefault());
    root.addEventListener("copy", (e) => e.preventDefault());
    root.addEventListener("cut", (e) => e.preventDefault());
    root.addEventListener("dragstart", (e) => e.preventDefault());
  }
  if (!document.body.dataset.shieldBound) {
    document.body.dataset.shieldBound = "1";
    const hide = () => shieldEl.classList.remove("hidden");
    const show = () => shieldEl.classList.add("hidden");
    document.addEventListener("visibilitychange", () =>
      document.hidden ? hide() : show());
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    window.addEventListener("pagehide", hide);
  }
}

export function disableContentProtection() {
  if (watermarkEl) watermarkEl.classList.add("hidden");
  if (shieldEl) shieldEl.classList.add("hidden");
  document.body.classList.remove("content-protected");
}
