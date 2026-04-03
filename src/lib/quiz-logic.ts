import type { QuizResultBand } from '@/lib/quiz-data'

export type AnswerBreakdownItem = {
  questionId: number
  question: string
  selectedLabel: string
  selectedScore: number
}

export function resolveResultLabel(score: number, resultBands: QuizResultBand[]): string {
  if (score === 13) {
    return 'You lucky fucker! You scored 13 exactly.'
  }

  const match = resultBands.find((band) => score >= band.minScore && score <= band.maxScore)
  return match?.label ?? 'No result'
}

export function toScore(value: unknown): number {
  if (typeof value === 'number') {
    return value
  }

  const parsed = Number(value)
  return Number.isNaN(parsed) ? 0 : parsed
}
