import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import type { AnswerBreakdownItem } from '@/lib/quiz-logic'
import { toScore } from '@/lib/quiz-logic'

type SaveRequestBody = {
  email?: string
  notes?: string
  totalScore: number
  resultLabel: string
  breakdown: AnswerBreakdownItem[]
}

type StoredQuizResult = {
  id: number | string
  email?: string
  totalScore: number
  resultLabel: string
  notes?: string
  breakdown: AnswerBreakdownItem[]
  createdAt: string
}

export const dynamic = 'force-dynamic'

function normalizeEmail(value: string | undefined): string | undefined {
  if (!value) {
    return undefined
  }

  const trimmed = value.trim().toLowerCase()
  return trimmed.length > 0 ? trimmed : undefined
}

export async function POST(request: Request) {
  const body = (await request.json()) as SaveRequestBody

  const email = normalizeEmail(body.email)

  if (!email) {
    return NextResponse.json(
      { error: 'Email is required to save quiz results.' },
      {
        status: 400,
      },
    )
  }

  if (!Array.isArray(body.breakdown) || body.breakdown.length === 0) {
    return NextResponse.json(
      { error: 'A score breakdown is required.' },
      {
        status: 400,
      },
    )
  }

  const payload = await getPayload({
    config: configPromise,
  })

  const created = (await payload.create({
    collection: 'quiz-results' as never,
    data: {
      email,
      totalScore: toScore(body.totalScore),
      resultLabel: body.resultLabel,
      notes: body.notes?.trim() || '',
      breakdown: body.breakdown.map((row) => ({
        questionId: toScore(row.questionId),
        question: row.question,
        selectedLabel: row.selectedLabel,
        selectedScore: toScore(row.selectedScore),
      })),
    },
  } as never)) as unknown as { id: string | number }

  return NextResponse.json(
    {
      id: created.id,
      saved: true,
    },
    { status: 201 },
  )
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const email = normalizeEmail(url.searchParams.get('email') || undefined)

  if (!email) {
    return NextResponse.json(
      { error: 'Email is required.' },
      {
        status: 400,
      },
    )
  }

  const payload = await getPayload({
    config: configPromise,
  })

  const result = await payload.find({
    collection: 'quiz-results' as never,
    where: {
      email: {
        equals: email,
      },
    },
    limit: 1,
    sort: '-createdAt',
  })

  const latest = (result.docs[0] as unknown as StoredQuizResult | undefined) ?? undefined

  if (!latest) {
    return NextResponse.json(
      {
        found: false,
      },
      { status: 404 },
    )
  }

  return NextResponse.json({
    found: true,
    data: {
      id: latest.id,
      email: latest.email,
      totalScore: latest.totalScore,
      resultLabel: latest.resultLabel,
      notes: latest.notes || '',
      breakdown: latest.breakdown,
      createdAt: latest.createdAt,
    },
  })
}
