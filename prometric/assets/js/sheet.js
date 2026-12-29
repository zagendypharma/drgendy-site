// مسؤولية واحدة: لوحة سفلية منزلقة (bottom sheet) لفهرس المحاور على الموبايل.
// على الشاشات الواسعة يبقى الفهرس شريطًا جانبيًا ثابتًا كما هو؛ اللوحة
// تُفعَّل بصريًا من CSS عند عرض الموبايل فقط، وهذا الملف يدير الفتح/الإغلاق.
import { haptic } from "./haptics.js";

export function initBottomSheet({ panel, backdrop, openBtn, closeBtn, handle }) {
  if (!panel || !backdrop || !openBtn) return { close: () => {} };
  let lastFocus = null;

  const isOpen = () => panel.classList.contains("sheet-open");

  function open() {
    lastFocus = document.activeElement;
    panel.classList.add("sheet-open");
    backdrop.classList.remove("hidden");
    // إطار واحد حتى يلتقط المتصفح حالة البداية ثم ينزلق بنابض CSS.
    requestAnimationFrame(() => backdrop.classList.add("sheet-backdrop-on"));
    openBtn.setAttribute("aria-expanded", "true");
    haptic(8);
    (closeBtn || panel).focus?.();
  }

  function close() {
    if (!isOpen()) return;
    panel.classList.remove("sheet-open");
    panel.style.transform = "";
    backdrop.classList.remove("sheet-backdrop-on");
    backdrop.classList.add("hidden");
    openBtn.setAttribute("aria-expanded", "false");
    haptic(8);
    lastFocus?.focus?.();
  }

  openBtn.addEventListener("click", () => (isOpen() ? close() : open()));
  closeBtn?.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  // اختيار محور من الفهرس يغلق اللوحة حتى يظهر المحتوى فورًا.
  panel.querySelectorAll("a[href^='#section-']").forEach((a) =>
    a.addEventListener("click", close));
  // روابط تُرسم لاحقًا عند البحث/التحميل: تفويض على اللوحة نفسها.
  panel.addEventListener("click", (e) => {
    if (e.target.closest?.("a[href^='#section-']")) close();
  });

  // إغلاق بالسحب لأسفل من المقبض: تتبع الإصبع ثم قرار بعتبة واضحة،
  // والعودة لمكانها بحركة نابضة من CSS إن لم تتجاوز العتبة.
  if (handle) {
    let startY = null;
    handle.addEventListener("pointerdown", (e) => {
      startY = e.clientY;
      panel.classList.add("sheet-dragging");
      handle.setPointerCapture?.(e.pointerId);
    });
    handle.addEventListener("pointermove", (e) => {
      if (startY === null) return;
      const dy = Math.max(0, e.clientY - startY);
      panel.style.transform = `translateY(${dy}px)`;
    });
    const endDrag = (e) => {
      if (startY === null) return;
      const dy = Math.max(0, e.clientY - startY);
      startY = null;
      panel.classList.remove("sheet-dragging");
      if (dy > 90) close();
      else panel.style.transform = "";
    };
    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
  }

  return { open, close, isOpen };
}
