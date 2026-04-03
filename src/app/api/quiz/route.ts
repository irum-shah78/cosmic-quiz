import { NextResponse } from 'next/server'

import { getOrCreateQuizDefinition } from '@/lib/payload-quiz-service'

export const dynamic = 'force-dynamic'

export async function GET() {
  const quiz = await getOrCreateQuizDefinition()
  return NextResponse.json(quiz)
}
