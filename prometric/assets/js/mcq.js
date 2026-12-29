// مسؤولية واحدة: منطق محرك الأسئلة التفاعلية (بدون أي أسئلة مدمجة).
// سكيما السؤال المستورد: { id, stem, options: [..], correctIndex, explanation, source }
export function gradeAnswer(question, chosenIndex) {
  return chosenIndex === question.correctIndex;
}

export function progressSummary(progress, totalQuestions) {
  const answered = Object.keys(progress.answers || {}).length;
  const correct = Object.values(progress.answers || {}).filter((a) => a.correct).length;
  const bookmarked = Object.values(progress.bookmarks || {}).filter(Boolean).length;
  return { answered, correct, bookmarked, totalQuestions };
}
