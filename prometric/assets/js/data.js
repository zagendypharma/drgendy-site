// مسؤولية واحدة: قراءة المحتوى.
// تنبيه حماية صريح: المحتوى الحقيقي يجب أن يعيش في Firestore بقواعد أمان
// (قراءة للمعتمدين فقط)، لا في ملفات GitHub Pages العامة. أي محتوى يوضع في
// ملفات ثابتة عامة يمكن لأي شخص قراءته مهما كانت شاشة الدخول.
import { skeletonContent } from "./structure.js";

export async function loadContent(fb) {
  if (!fb) return skeletonContent(); // معاينة محلية: هيكل فقط
  const { collection, getDocs, orderBy, query } = fb.fsMod;
  const snap = await getDocs(query(collection(fb.db, "content"), orderBy("priority")));
  if (snap.empty) return skeletonContent();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
