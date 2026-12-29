// مسؤولية واحدة: قراءة المحتوى.
// تنبيه حماية صريح: المحتوى الحقيقي يجب أن يعيش في Firestore بقواعد أمان
// (قراءة للمعتمدين فقط)، لا في ملفات GitHub Pages العامة. أي محتوى يوضع في
// ملفات ثابتة عامة يمكن لأي شخص قراءته مهما كانت شاشة الدخول.
// الترتيب المعروض دائمًا ترتيب صورة الطبيب (29 محاضرة): مستندات Firestore
// تُدمج على الهيكل بمعرّف المحاضرة، فلا يغيّر الاستيراد الترتيب ولا يحذف تكرارًا.
import { skeletonContent } from "./structure.js";

export async function loadContent(fb) {
  const skeleton = skeletonContent();
  if (!fb) return skeleton; // معاينة محلية: هيكل فقط
  const { collection, getDocs } = fb.fsMod;
  // بلا orderBy: مستند بلا priority كان يُستبعد من النتائج فيختفي محتواه.
  const snap = await getDocs(collection(fb.db, "content"));
  if (snap.empty) return skeleton;
  const byId = new Map(snap.docs.map((d) => [d.id, { id: d.id, ...d.data() }]));
  return skeleton.map((lec) => {
    const doc = byId.get(lec.id);
    if (!doc) return lec;
    // عنوان/ترتيب الصورة ثابتان؛ من المستند نأخذ العناوين الفرعية بمحتواها فقط.
    return { ...lec, subsections: doc.subsections?.length ? doc.subsections : lec.subsections };
  });
}
