// مسؤولية واحدة: هيكل المحاور مرتبًا بالأهمية الدوائية لامتحان الصيدلي السعودي KSA.
// عناوين وهيكل فقط — لا محتوى علمي ولا أسئلة هنا. المحتوى الحقيقي يأتي من Firestore بعد الاستيراد.
export const SECTIONS = [
  { id: "cardiovascular", priority: 1, titleAr: "القلب والأوعية الدموية وفشل القلب", titleEn: "Cardiovascular + Heart Failure" },
  { id: "diabetes-endocrine", priority: 2, titleAr: "السكري والغدد الصماء", titleEn: "Diabetes / Endocrine" },
  { id: "cns", priority: 3, titleAr: "الجهاز العصبي المركزي", titleEn: "CNS" },
  { id: "equations", priority: 4, titleAr: "المعادلات والحسابات — مسار تدريب ثابت", titleEn: "Equations / Calculations" },
  { id: "antibiotics", priority: 5, titleAr: "المضادات الحيوية والأمراض المعدية", titleEn: "Antibiotics / Infectious Diseases" },
  { id: "respiratory", priority: 6, titleAr: "الجهاز التنفسي", titleEn: "Respiratory" },
  { id: "gi", priority: 7, titleAr: "الجهاز الهضمي والكبد", titleEn: "GI / Hepatic" },
  { id: "renal", priority: 8, titleAr: "الكلى والسوائل والأملاح", titleEn: "Renal / Fluids & Electrolytes" },
  { id: "oncology", priority: 9, titleAr: "الأورام", titleEn: "Oncology" },
  { id: "otc", priority: 10, titleAr: "الأدوية دون وصفة والرعاية الذاتية", titleEn: "OTC / Self-Care" },
  { id: "practice-law-ksa", priority: 11, titleAr: "ممارسة الصيدلة والأنظمة في السعودية", titleEn: "Pharmacy Practice & Law — KSA" },
];

// قالب عنوان فرعي فارغ: أماكن النص والملاحظات والريكورد والفيديو والأسئلة.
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
    videos: [],  // [{ title, youtubeId }] — فيديوهات YouTube غير مدرجة فقط
    questions: [] // أسئلة متكررة مستوردة فقط، بالسكيما الموثقة
  };
}

export function skeletonContent() {
  return SECTIONS.map((s) => ({ ...s, subsections: [emptySubsection(1)] }));
}
