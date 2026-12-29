// مسؤولية واحدة: حفظ تقدم الأسئلة وعلامات المراجعة محليًا على جهاز المستخدم.
const KEY = "prometric-ksa-progress-v1";

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { answers: {}, bookmarks: {} }; }
  catch { return { answers: {}, bookmarks: {} }; }
}

// يرجع true عند نجاح الحفظ وfalse عند تعذره (امتلاء/حظر التخزين)،
// حتى تستطيع الواجهة المتفائلة التراجع وإظهار الفشل بدل ادعاء الحفظ.
export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
