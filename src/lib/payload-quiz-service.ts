import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { defaultQuizDefinition, type QuizDefinition } from '@/lib/quiz-data'

type QuizDocument = {
  title: string
  questions: Array<{
    questionId: number
    prompt: string
    options: Array<{
      label: string
      score: number
    }>
  }>
  resultBands: Array<{
    minScore: number
    maxScore: number
    label: string
  }>
}

function shuffleOptions<T>(items: T[]): T[] {
  const cloned = [...items]
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1))
    ;[cloned[i], cloned[randomIndex]] = [cloned[randomIndex], cloned[i]]
  }
  return cloned
}

function withShuffledOptions(quiz: QuizDefinition): QuizDefinition {
  return {
    ...quiz,
    questions: quiz.questions.map((question) => ({
      ...question,
      options: shuffleOptions(question.options),
    })),
  }
}

export async function getOrCreateQuizDefinition(): Promise<QuizDefinition> {
  const payload = await getPayload({
    config: configPromise,
  })

  const existing = await payload.find({
    collection: 'quizzes' as never,
    limit: 1,
    sort: '-updatedAt',
  })

  const quizDoc = (existing.docs[0] as unknown as QuizDocument | undefined) ?? undefined

  if (quizDoc) {
    const mapped: QuizDefinition = {
      title: quizDoc.title,
      questions: quizDoc.questions.map((question) => ({
        questionId: question.questionId,
        prompt: question.prompt,
        options: question.options.map((option) => ({
          label: option.label,
          score: option.score,
        })),
      })),
      resultBands: quizDoc.resultBands.map((band) => ({
        minScore: band.minScore,
        maxScore: band.maxScore,
        label: band.label,
      })),
    }

    return withShuffledOptions(mapped)
  }

  await payload.create({
    collection: 'quizzes' as never,
    data: defaultQuizDefinition,
  } as never)

  return withShuffledOptions(defaultQuizDefinition)
}
