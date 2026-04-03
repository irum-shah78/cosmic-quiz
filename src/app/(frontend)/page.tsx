import React from 'react'
import QuizComponent from '@/app/(frontend)/components/quiz-component'
import './styles.css'
import { getOrCreateQuizDefinition } from '@/lib/payload-quiz-service'

export default async function HomePage() {
  const quiz = await getOrCreateQuizDefinition()

  return <QuizComponent quiz={quiz} />
}
