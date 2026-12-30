// مسؤولية واحدة: رسم المحاضرات والعناوين الفرعية والأسئلة في الصفحة.
import { gradeAnswer, progressSummary } from "./mcq.js";
import { loadProgress, saveProgress } from "./storage.js";
import { haptic } from "./haptics.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function slot(title, bodyHtml, extraClass = "", badgeHtml = "") {
  return `<div class="slot ${extraClass}"><h3>${esc(title)}${badgeHtml}</h3>${bodyHtml}</div>`;
}

// علامة الطبيب المميزة: شارة ذهبية مائلة بأيقونة قلم مرسومة SVG ونص «بخط اليد»،
// تختلف بصريًا عن النص المطبوع حتى تُلمح الملاحظة اليدوية من أول نظرة.
const PENCIL_SVG = `<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14.5 6.5l3 3" stroke="currentColor" stroke-width="2"/></svg>`;
export const HANDWRITTEN_BADGE =
  `<span class="handwritten-badge" title="ملاحظة مكتوبة بخط يد الطبيب">${PENCIL_SVG}بخط اليد</span>`;
const PRINTED_BADGE = `<span class="printed-badge">مطبوع</span>`;

// تطبيع الملاحظات: قائمة notes المفردة، أو doctorNotes النصي القديم
// (بخط اليد افتراضيًا ما لم يُصرَّح بعكس ذلك في doctorNotesHandwritten).
export function normalizeNotes(sub) {
  if (Array.isArray(sub.notes) && sub.notes.length) {
    return sub.notes.filter((n) => n && n.text)
      .map((n) => ({ text: n.text, handwritten: n.handwritten === true, sourcePage: n.sourcePage }));
  }
  if (sub.doctorNotes) {
    return [{ text: sub.doctorNotes, handwritten: sub.doctorNotesHandwritten !== false }];
  }
  return [];
}

function renderNotes(sub) {
  const notes = normalizeNotes(sub);
  if (!notes.length) {
    return `<p class="muted">مكان ملاحظات الطبيب المكتوبة بخط يده في الملف — تُعبأ عند الاستيراد وتحمل شارة «بخط اليد».</p>`;
  }
  return notes.map((n) => `
    <div class="note ${n.handwritten ? "note-handwritten" : "note-printed"}"
      data-handwritten="${n.handwritten}">
      ${n.handwritten ? HANDWRITTEN_BADGE : PRINTED_BADGE}
      <div>${esc(n.text).replace(/\n/g, "<br>")}</div>
      ${n.sourcePage ? `<p class="muted">صفحة ${esc(n.sourcePage)} من الملف</p>` : ""}
    </div>`).join("");
}

function renderImages(sub) {
  const images = (sub.images || []).filter((im) => im && im.url);
  if (!images.length) return "";
  return images.map((im) => `
    <figure class="lecture-image">
      <img src="${esc(im.url)}" alt="${esc(im.caption || sub.title || "صورة توضيحية")}"
        loading="lazy" decoding="async">
      ${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}
    </figure>`).join("");
}

function renderSubsection(sub) {
  const ocr = (sub.ocrText
    ? `<div>${esc(sub.ocrText).replace(/\n/g, "<br>")}</div>`
    : `<p class="muted">مكان نص OCR المستخرج من PDF المحاضرة — يُعبأ عند الاستيراد.</p>`)
    + renderImages(sub);
  const notes = renderNotes(sub);
  const hasHandwritten = normalizeNotes(sub).some((n) => n.handwritten);
  const audio = (sub.audio || []).length
    ? sub.audio.map((a) => `<p>${esc(a.title)}</p><audio controls preload="none" src="${esc(a.url)}"></audio>`).join("")
    : `<p class="muted">مكان ريكوردات هذا العنوان الفرعي.</p>`;
  const videos = (sub.videos || []).length
    ? sub.videos.map((v) => `
        <p>${esc(v.title)}</p>
        <iframe class="video-frame" loading="lazy" allowfullscreen
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtubeId)}"
          title="${esc(v.title)}"></iframe>`).join("")
    : `<p class="muted">مكان فيديو YouTube غير المدرج لهذا العنوان الفرعي — الرابط يظهر هنا فقط داخل الصفحة المحمية.</p>`;
  const questions = (sub.questions || []).length
    ? sub.questions.map((q) => renderQuestion(q)).join("")
    : `<p class="muted">مكان أسئلة Prometric KSA المتكررة على هذا الموضوع — تُستورد من مصدرها، لا تُختلق.</p>`;

  return `<article class="subsection">
    <h3>${esc(sub.title)}</h3>
    ${slot("الفيديو", videos)}
    ${slot("الشرح (نص المحاضرة OCR)", ocr)}
    ${slot("ملاحظات الطبيب", notes,
      hasHandwritten ? "slot-handwritten" : "slot-notes",
      hasHandwritten || !normalizeNotes(sub).length ? HANDWRITTEN_BADGE : "")}
    ${slot("الريكوردات", audio)}
    ${slot("أسئلة متكررة تفاعلية", questions)}
  </article>`;
}

function renderQuestion(q) {
  const progress = loadProgress();
  const saved = progress.answers[q.id];
  const bookmarked = !!progress.bookmarks[q.id];
  const options = q.options.map((opt, i) => {
    let cls = "mcq-option";
    if (saved) {
      if (i === q.correctIndex) cls += " correct";
      else if (i === saved.chosen) cls += " wrong";
    }
    return `<button type="button" class="${cls}" data-qid="${esc(q.id)}" data-index="${i}">${esc(opt)}</button>`;
  }).join("");
  const explanation = saved && q.explanation
    ? `<div class="explanation"><strong>الشرح:</strong> ${esc(q.explanation)}</div>` : "";
  return `<div class="mcq" data-question="${esc(q.id)}">
    <p><strong>${esc(q.stem)}</strong></p>
    ${options}
    <div class="row">
      <button type="button" class="btn" data-bookmark="${esc(q.id)}" aria-pressed="${bookmarked}">${bookmarked ? "إلغاء علامة المراجعة" : "علامة مراجعة"}</button>
    </div>
    ${explanation}
  </div>`;
}

export function renderSections(root, navRoot, sections, filter = "") {
  const q = filter.trim().toLowerCase();
  const wantsHandwritten = q.includes("بخط اليد") || q.includes("handwritten");
  const nn = (s) => String(s.seq ?? s.priority).padStart(2, "0");
  const visible = sections.filter((s) =>
    !q || s.titleAr.toLowerCase().includes(q) || s.titleEn.toLowerCase().includes(q)
    || (s.code || "").toLowerCase().includes(q) || nn(s) === q
    || (s.nonPharma && (q.includes("nonpharma") || q.includes("غير دوائي")))
    || (wantsHandwritten && (s.subsections || []).some((sub) =>
      normalizeNotes(sub).some((n) => n.handwritten))));
  // بأمر الطبيب: أسماء القائمة الجانبية بالإنجليزية كما في صورة العناوين.
  navRoot.innerHTML = visible.map((s) =>
    `<a href="#section-${esc(s.id)}" dir="ltr" lang="en">${nn(s)} | ${esc(s.titleEn)}</a>`).join("")
    || `<p class="muted">لا نتائج مطابقة للبحث.</p>`;
  root.innerHTML = visible.map((s) => `
    <article class="section-card" id="section-${esc(s.id)}" data-seq="${s.seq ?? s.priority}" data-priority="${s.priority}">
      <div class="section-head">
        <span class="priority">المحاضرة ${nn(s)}</span>
        <div class="titles">
          <h2>${esc(s.titleAr)}</h2>
          <p class="section-en">${esc(s.code || s.titleEn)}${s.nonPharma ? " — Non-pharma" : ""}</p>
        </div>
      </div>
      ${(s.subsections || []).map(renderSubsection).join("")}
    </article>`).join("");
  bindQuestions(root, sections);
  updateProgressText(sections);
}

function allQuestions(sections) {
  return sections.flatMap((s) => (s.subsections || []).flatMap((sub) => sub.questions || []));
}

function updateProgressText(sections, progress = loadProgress()) {
  const el = document.getElementById("progressText");
  if (!el) return;
  const sum = progressSummary(progress, allQuestions(sections).length);
  el.textContent = sum.totalQuestions === 0
    ? "لا أسئلة مستوردة بعد."
    : `أجبت عن ${sum.answered} من ${sum.totalQuestions} — الصحيح ${sum.correct} — للمراجعة ${sum.bookmarked}.`;
}

// هيكل تحميل داخل منطقة المحتوى أثناء جلب المحاضرات.
export function renderSkeleton(root) {
  root.innerHTML = `<div class="skeleton" role="status" aria-label="جارٍ تحميل المحتوى">
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-line skeleton-title"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line skeleton-short"></div>
      <div class="skeleton-btn"></div>
    </div>
    <p class="muted">جارٍ تحميل المحتوى…</p>
  </div>`;
}

function showSaveError(container) {
  container.querySelector(".save-error")?.remove();
  const el = document.createElement("p");
  el.className = "save-error";
  el.setAttribute("role", "alert");
  el.textContent = "تعذر حفظ تقدمك على هذا الجهاز، فتراجعنا عن التغيير. حرّر مساحة أو جرّب مرة أخرى.";
  container.append(el);
}

// واجهة متفائلة: النتيجة تظهر فورًا في مكانها، ثم يُحفظ التقدم؛
// عند تعذر الحفظ نتراجع بصريًا ونعلن الفشل بدل ادعاء أنه حُفظ.
// (عند ربط مزامنة سحابية لاحقًا يبقى النمط نفسه: عرض فوري ثم تأكيد/تراجع.)
function bindQuestions(root, sections) {
  const byId = new Map(allQuestions(sections).map((q) => [q.id, q]));
  root.querySelectorAll(".mcq-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      const question = byId.get(btn.dataset.qid);
      if (!question) return;
      const box = btn.closest(".mcq");
      const chosen = Number(btn.dataset.index);
      const correct = gradeAnswer(question, chosen);
      const previous = loadProgress();
      const progress = loadProgress();
      progress.answers[question.id] = { chosen, correct };

      const paint = (answer) => {
        box.querySelectorAll(".mcq-option").forEach((opt) => {
          const i = Number(opt.dataset.index);
          opt.classList.toggle("correct", !!answer && i === question.correctIndex);
          opt.classList.toggle("wrong", !!answer && i === answer.chosen && !answer.correct);
        });
        box.querySelector(".explanation")?.remove();
        if (answer && question.explanation) {
          const ex = document.createElement("div");
          ex.className = "explanation";
          ex.innerHTML = `<strong>الشرح:</strong> ${esc(question.explanation)}`;
          box.append(ex);
        }
      };

      box.querySelector(".save-error")?.remove();
      paint(progress.answers[question.id]);
      updateProgressText(sections, progress);
      haptic(correct ? 12 : [28, 40, 28]);
      if (!saveProgress(progress)) {
        paint(previous.answers[question.id] || null);
        updateProgressText(sections, previous);
        showSaveError(box);
      }
    });
  });
  root.querySelectorAll("[data-bookmark]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.bookmark;
      const previous = loadProgress();
      const progress = loadProgress();
      const next = !progress.bookmarks[id];
      progress.bookmarks[id] = next;

      const paint = (marked) => {
        btn.textContent = marked ? "إلغاء علامة المراجعة" : "علامة مراجعة";
        btn.setAttribute("aria-pressed", String(!!marked));
      };

      btn.closest(".mcq")?.querySelector(".save-error")?.remove();
      paint(next);
      updateProgressText(sections, progress);
      haptic(10);
      if (!saveProgress(progress)) {
        paint(previous.bookmarks[id]);
        updateProgressText(sections, previous);
        const box = btn.closest(".mcq");
        if (box) showSaveError(box);
      }
    });
  });
}

export function renderAdminLists(pending, approved, onDecide) {
  const pendingRoot = document.getElementById("pendingRequests");
  const approvedRoot = document.getElementById("approvedList");
  pendingRoot.innerHTML = pending.length ? "" : `<p class="muted">لا طلبات معلقة.</p>`;
  pending.forEach((r) => {
    const div = document.createElement("div");
    div.className = "admin-item";
    div.innerHTML = `<span><strong>${esc(r.displayName || "بدون اسم")}</strong><br>${esc(r.email)}</span>`;
    const actions = document.createElement("span");
    actions.className = "row";
    const ok = document.createElement("button");
    ok.className = "btn btn-primary"; ok.textContent = "قبول";
    ok.addEventListener("click", () => onDecide(r, true));
    const no = document.createElement("button");
    no.className = "btn btn-danger"; no.textContent = "رفض";
    no.addEventListener("click", () => onDecide(r, false));
    actions.append(ok, no);
    div.append(actions);
    pendingRoot.append(div);
  });
  approvedRoot.innerHTML = approved.length
    ? approved.map((u) => `<div class="admin-item"><span><strong>${esc(u.displayName || "بدون اسم")}</strong><br>${esc(u.email)}</span><span class="priority">معتمد</span></div>`).join("")
    : `<p class="muted">لا حسابات معتمدة بعد.</p>`;
}
