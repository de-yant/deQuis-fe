export function cleanQuizTitle(title: string): string {
  return title.replace(/^Quizzes\s*\d+\s*[-:.]?\s*/i, '').trim()
}
