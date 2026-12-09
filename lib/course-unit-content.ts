export type ComprehensionContent = {
  text: string
  prompt: string
  options: readonly [string, string, string]
  correct: 0 | 1 | 2
  tip: string
}

export type LessonContent = {
  title: string
  read: ComprehensionContent
  listen: ComprehensionContent
  write: { prompt: string; answers: readonly string[]; tip: string }
  speak: { phrase: string; tip: string }
}

export type UnitContent = {
  slug: string
  title: string
  goal: string
  lessons: readonly [LessonContent, LessonContent]
}
