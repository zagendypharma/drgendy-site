// مسؤولية واحدة: اهتزاز لمسي خفيف للإجراءات المهمة حيث يدعمه المتصفح.
// حدّ صريح: navigator.vibrate غير مضمون في موقع ويب على iPhone
// (Safari على iOS لا يدعمه عمليًا)؛ الاهتزاز المضمون هناك يحتاج تطبيقًا
// native أو غلافًا native. هنا هو تحسين تدريجي فقط: غيابه لا يكسر شيئًا.
export function haptic(pattern = 10) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
      return true;
    }
  } catch { /* متصفح يرفض الاهتزاز: تجاهل بهدوء */ }
  return false;
}
