// مسؤولية واحدة: هيكل المحاضرات التسلسلي كما في صورة عناوين المواضيع التي أرسلها الطبيب.
// 29 محاضرة بترتيب الصورة بالضبط وترقيم NN تسلسلي؛ التكرارات (HTN×3، Immune×4،
// CNS×3، AB، Errors×3) أجزاء مرقمة كما هي — لا تُحذف ولا تُدمج ولا تُحكم كمكررة.
// عناوين وهيكل فقط — لا محتوى علمي ولا أسئلة هنا. المحتوى الحقيقي يأتي من Firestore بعد الاستيراد.
// حقل priority = رقم التسلسل نفسه (توافق مع ترتيب Firestore والاستيراد القائم).
const L = (seq, id, code, titleEn, titleAr, nonPharma = false) =>
  ({ seq, priority: seq, id, code, titleEn, titleAr, nonPharma });

export const LECTURES = [
  L(0, "calculations", "00-Calculations", "Calculations", "الحسابات"),
  L(1, "diabetes-1", "01-Diabetes", "Diabetes", "السكري"),
  L(2, "diabetes-questions", "02-Diabetes-Questions", "Diabetes + Questions", "السكري + أسئلة"),
  L(3, "study-design-1", "03-Study-Design", "Study Design", "تصميم الدراسات", true),
  L(4, "study-design-vaccine-1", "04-Study-Design-Vaccine-1", "Study Design + Vaccine (Part 1)", "تصميم الدراسات + اللقاحات ١", true),
  L(5, "vaccine", "05-Vaccine", "Vaccine", "اللقاحات"),
  L(6, "htn-1", "06-HTN-1", "HTN — Part 1", "ارتفاع ضغط الدم ١"),
  L(7, "htn-2", "07-HTN-2", "HTN — Part 2", "ارتفاع ضغط الدم ٢"),
  L(8, "htn-3", "08-HTN-3", "HTN — Part 3", "ارتفاع ضغط الدم ٣"),
  L(9, "genomic", "09-Genomic", "Genomic", "الجينوم", true),
  L(10, "revision-1", "10-Revision", "Revision", "مراجعة"),
  L(11, "immune-1", "11-Immune-1", "Immune — Part 1", "المناعة ١", true),
  L(12, "immune-2", "12-Immune-2", "Immune — Part 2", "المناعة ٢", true),
  L(13, "immune-3", "13-Immune-3", "Immune — Part 3", "المناعة ٣", true),
  L(14, "immune-4", "14-Immune-4", "Immune — Part 4", "المناعة ٤", true),
  L(15, "asthma", "15-Asthma", "Asthma", "الربو"),
  L(16, "dyslipidemia", "16-Dyslipidemia", "Dyslipidemia", "اضطراب دهون الدم"),
  L(17, "cns-1", "17-CNS-1", "CNS — Part 1", "الجهاز العصبي المركزي ١"),
  L(18, "cns-2", "18-CNS-2", "CNS — Part 2", "الجهاز العصبي المركزي ٢"),
  L(19, "cns-3", "19-CNS-3", "CNS — Part 3", "الجهاز العصبي المركزي ٣"),
  L(20, "ab-microbiology", "20-AB-Microbiology", "AB + Microbiology", "المضادات الحيوية + الميكروبيولوجي"),
  L(21, "ab-1", "21-AB-1", "AB — Part 1", "المضادات الحيوية ١"),
  L(22, "ab-2", "22-AB-2", "AB — Part 2", "المضادات الحيوية ٢"),
  L(23, "error-1", "23-Errors-1", "Medication Errors — Part 1", "الأخطاء الدوائية ١", true),
  L(24, "error-2", "24-Errors-2", "Medication Errors — Part 2", "الأخطاء الدوائية ٢", true),
  L(25, "error-3", "25-Errors-3", "Medication Errors — Part 3", "الأخطاء الدوائية ٣", true),
  L(26, "ethics-regulation", "26-Ethics-DrugDistribution-Regulation", "Ethics + Drug Distribution + Regulation", "الأخلاقيات + توزيع الدواء + التنظيم", true),
  L(27, "thyroid-economics", "27-Thyroid-Economics", "Thyroid + Economics", "الغدة الدرقية + الاقتصاديات", true),
  L(28, "coagulation-herbal", "28-Coagulation-Herbal", "Coagulation + Herbal", "التجلط + الأعشاب"),
  L(29, "revision-2", "29-Revision", "Revision", "مراجعة ختامية"),
];

// اسم قديم محفوظ للتوافق مع أي مستورد قائم.
export const SECTIONS = LECTURES;

// قالب عنوان فرعي فارغ داخل المحاضرة: فيديو وشرح وملاحظات وريكورد وأسئلة.
export function emptySubsection(index = 1) {
  return {
    id: `sub-${index}`,
    title: `عنوان فرعي ${index} — يُعبأ من المحاضرة عند الاستيراد`,
    ocrText: "",
    doctorNotes: "",
    // ملاحظات الطبيب في الملف بخط يده افتراضيًا؛ كل ملاحظة تحمل
    // handwritten:true/false حتى تحمل اليدوية شارة «بخط اليد» المميزة.
    doctorNotesHandwritten: true,
    notes: [], // [{ text, handwritten, sourcePage? }]
    audio: [],   // [{ title, url }] — روابط ريكوردات
    images: [],  // [{ url, caption }] — صور توضيحية وسط الشرح
    videos: [],  // [{ title, youtubeId }] — فيديوهات YouTube غير مدرجة فقط
    questions: [] // أسئلة متكررة مستوردة فقط، بالسكيما الموثقة
  };
}

export function skeletonContent() {
  return LECTURES.map((s) => ({ ...s, subsections: [emptySubsection(1)] }));
}
