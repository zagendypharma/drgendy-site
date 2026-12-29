// مسؤولية واحدة: ربط الحالات والواجهة ببعضها (نقطة الدخول).
import { loadFirebase } from "./firebase.js";
import { signInWithGoogle, signOut, resolveAccess } from "./auth.js";
import { loadContent } from "./data.js";
import { renderSections, renderAdminLists, renderSkeleton } from "./render.js";
import { listPending, listApproved, decide } from "./admin.js";
import { initBottomSheet } from "./sheet.js";
import { haptic } from "./haptics.js";
import { enableContentProtection, disableContentProtection } from "./protect.js";

const $ = (id) => document.getElementById(id);
const states = {
  "signed-out": "stateSignedOut",
  pending: "statePending",
  rejected: "stateRejected",
  approved: "stateApproved",
  admin: "stateApproved"
};

let fb = null;
let sections = [];

function showError(message) {
  const el = $("appError");
  el.textContent = message || "";
  el.classList.toggle("hidden", !message);
}

async function showState(state, user = null) {
  $("skeleton").classList.add("hidden");
  Object.values(states).forEach((id) => $(id).classList.add("hidden"));
  $(states[state]).classList.remove("hidden");
  $("signOutBtn").classList.toggle("hidden", state === "signed-out" || !fb);
  $("indexFab").classList.toggle("hidden", state !== "approved" && state !== "admin");
  if (state !== "approved" && state !== "admin") disableContentProtection();
  if (state === "pending") $("pendingEmail").textContent = user?.email || "";
  if (state === "approved" || state === "admin") {
    enableContentProtection(user?.email || user?.displayName || "");
    renderSkeleton($("sectionsRoot"));
    sections = await loadContent(fb);
    renderSections($("sectionsRoot"), $("sideNav"), sections, $("searchInput").value);
    $("adminPanel").classList.toggle("hidden", state !== "admin");
    if (state === "admin") await refreshAdmin();
  }
}

async function refreshAdmin() {
  if (!fb) { renderAdminLists([], [], () => {}); return; }
  const [pending, approved] = await Promise.all([listPending(fb), listApproved(fb)]);
  renderAdminLists(pending, approved, async (request, approve) => {
    haptic(12);
    try { await decide(fb, request, approve); await refreshAdmin(); }
    catch (e) { showError(`تعذر تنفيذ القرار: ${e.message}`); }
  });
}

function initTheme() {
  const saved = localStorage.getItem("prometric-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  $("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("prometric-theme", next);
    $("themeToggle").textContent = next === "dark" ? "الوضع النهاري" : "الوضع الليلي";
  });
}

async function init() {
  initTheme();
  initBottomSheet({
    panel: $("indexPanel"),
    backdrop: $("sheetBackdrop"),
    openBtn: $("indexFab"),
    closeBtn: $("sheetCloseBtn"),
    handle: $("sheetHandle")
  });
  $("searchInput").addEventListener("input", (e) =>
    renderSections($("sectionsRoot"), $("sideNav"), sections, e.target.value));
  // إبراز ملاحظات خط اليد: يخفت ما عداها، ويُحفظ الاختيار على الجهاز.
  const hwToggle = $("handwrittenToggle");
  const applyHandwrittenFocus = (on) => {
    document.body.classList.toggle("handwritten-focus", on);
    hwToggle.setAttribute("aria-pressed", String(on));
    hwToggle.textContent = on ? "إظهار كل المحتوى" : "إبراز ملاحظات خط اليد فقط";
  };
  applyHandwrittenFocus(localStorage.getItem("prometric-handwritten-focus") === "1");
  hwToggle.addEventListener("click", () => {
    const on = !document.body.classList.contains("handwritten-focus");
    applyHandwrittenFocus(on);
    localStorage.setItem("prometric-handwritten-focus", on ? "1" : "0");
    haptic(10);
  });
  document.querySelectorAll("[data-back-to-signin]").forEach((btn) =>
    btn.addEventListener("click", () => showState("signed-out")));

  fb = await loadFirebase();
  if (!fb) {
    // وضع معاينة محلي: هيكل فقط، وحالات تجريبية، ولا ادعاء بأن الدخول الحقيقي يعمل.
    $("previewBanner").classList.remove("hidden");
    $("previewStates").classList.remove("hidden");
    $("googleSignInBtn").addEventListener("click", () =>
      showError("تسجيل دخول Google غير مفعّل بعد: يلزم إعداد Firebase الحقيقي أولًا (انظر README)."));
    document.querySelectorAll("[data-preview-state]").forEach((btn) =>
      btn.addEventListener("click", () => showState(btn.dataset.previewState)));
    await showState("signed-out");
    return;
  }

  $("googleSignInBtn").addEventListener("click", async () => {
    haptic(12);
    try { showError(""); await signInWithGoogle(fb); }
    catch (e) { showError(`تعذر تسجيل الدخول: ${e.message}`); }
  });
  $("signOutBtn").addEventListener("click", () => signOut(fb));
  fb.authMod.onAuthStateChanged(fb.auth, async (user) => {
    try {
      const { state } = await resolveAccess(fb, user);
      await showState(state, user);
    } catch (e) {
      showError(`تعذر التحقق من حالة الاعتماد: ${e.message}`);
      await showState("signed-out");
    }
  });
}

init().catch((e) => showError(`حدث خطأ في بدء المنصة: ${e.message}`));
