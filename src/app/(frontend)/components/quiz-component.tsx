'use client'
import { useState } from 'react'

import type { QuizDefinition } from '@/lib/quiz-data'
import { resolveResultLabel, type AnswerBreakdownItem } from '@/lib/quiz-logic'

type SelectedAnswer = {
  questionId: number
  selectedLabel: string
  selectedScore: number
}

type SavedResult = {
  totalScore: number
  resultLabel: string
  notes: string
  breakdown: AnswerBreakdownItem[]
  createdAt: string
}

type QuizComponentProps = {
  quiz: QuizDefinition
}

export default function QuizComponent({ quiz }: QuizComponentProps) {
  const [answers, setAnswers] = useState<Record<number, SelectedAnswer>>({})
  const [showScorePage, setShowScorePage] = useState(false)
  const [notes, setNotes] = useState('')
  const [email, setEmail] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [retrieveEmail, setRetrieveEmail] = useState('')
  const [retrievedResult, setRetrievedResult] = useState<SavedResult | null>(null)
  const [retrieveMessage, setRetrieveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isRetrieving, setIsRetrieving] = useState(false)

  const shuffledQuestions = quiz.questions

  const allAnswered = shuffledQuestions.length === Object.keys(answers).length

  const totalScore = Object.values(answers).reduce((sum, answer) => sum + answer.selectedScore, 0)
  const resultLabel = resolveResultLabel(totalScore, quiz.resultBands)

  const currentBreakdown: AnswerBreakdownItem[] = shuffledQuestions.map((question) => {
    const answer = answers[question.questionId]
    return {
      questionId: question.questionId,
      question: question.prompt,
      selectedLabel: answer?.selectedLabel || 'No answer selected',
      selectedScore: answer?.selectedScore ?? 0,
    }
  })

  function selectAnswer(questionId: number, selectedLabel: string, selectedScore: number) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedLabel,
        selectedScore,
      },
    }))
  }

  async function saveResult() {
    setSaveMessage('')

    if (!email.trim()) {
      setSaveMessage('Enter an email if you want to save this result.')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/quiz-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          notes,
          totalScore,
          resultLabel,
          breakdown: currentBreakdown,
        }),
      })

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string }
        setSaveMessage(payload.error || 'Could not save your result.')
        return
      }

      setSaveMessage('Saved successfully.')
    } catch {
      setSaveMessage('Could not save your result.')
    } finally {
      setIsSaving(false)
    }
  }

  async function retrieveResult() {
    setRetrieveMessage('')
    setRetrievedResult(null)

    if (!retrieveEmail.trim()) {
      setRetrieveMessage('Enter an email to retrieve previous results.')
      return
    }

    setIsRetrieving(true)
    try {
      const response = await fetch(`/api/quiz-results?email=${encodeURIComponent(retrieveEmail)}`)

      if (!response.ok) {
        if (response.status === 404) {
          setRetrieveMessage('No saved result found for this email.')
          return
        }

        const payload = (await response.json()) as { error?: string }
        setRetrieveMessage(payload.error || 'Could not retrieve results.')
        return
      }

      const payload = (await response.json()) as {
        data: {
          totalScore: number
          resultLabel: string
          notes?: string
          breakdown: AnswerBreakdownItem[]
          createdAt: string
        }
      }

      setRetrievedResult({
        totalScore: payload.data.totalScore,
        resultLabel: payload.data.resultLabel,
        notes: payload.data.notes || '',
        breakdown: payload.data.breakdown,
        createdAt: payload.data.createdAt,
      })
    } catch {
      setRetrieveMessage('Could not retrieve results.')
    } finally {
      setIsRetrieving(false)
    }
  }

  if (!showScorePage) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 text-white sm:px-6">
        <h1 className="mb-2 text-center text-3xl font-bold sm:text-4xl">{quiz.title}</h1>
        <p className="mb-8 text-center text-sm text-slate-300">Answer all questions to see your score.</p>

        <div className="space-y-5">
          {shuffledQuestions.map((question) => (
            <section key={question.questionId} className="rounded-lg border border-slate-700 bg-slate-900 p-4">
              <h2 className="mb-3 text-base font-semibold sm:text-lg">
                {question.questionId}. {question.prompt}
              </h2>

              <div className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = answers[question.questionId]?.selectedLabel === option.label
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => selectAnswer(question.questionId, option.label, option.score)}
                      className={`w-full rounded border px-3 py-2 text-left text-sm transition sm:text-base ${
                        isSelected
                          ? 'border-indigo-400 bg-indigo-600 text-white'
                          : 'border-slate-600 bg-slate-800 text-slate-100 hover:border-indigo-400'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <button
          type="button"
          disabled={!allAnswered}
          onClick={() => setShowScorePage(true)}
          className={`mt-6 w-full rounded px-4 py-3 font-semibold ${
            allAnswered
              ? 'bg-indigo-600 text-white hover:bg-indigo-500'
              : 'cursor-not-allowed bg-slate-700 text-slate-400'
          }`}
        >
          Submit Quiz
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 text-white sm:px-6">
      <h1 className="text-center text-3xl font-bold sm:text-4xl">{quiz.title}</h1>

      <section className="rounded-lg border border-slate-700 bg-slate-900 p-4">
        <p className="text-lg">
          Total score: <strong>{totalScore}</strong>
        </p>
        <p className="mt-2 text-indigo-300">{resultLabel}</p>
      </section>

      <section className="rounded-lg border border-slate-700 bg-slate-900 p-4">
        <h2 className="mb-3 text-xl font-semibold">Score breakdown</h2>
        <ul className="space-y-3">
          {currentBreakdown.map((row) => (
            <li key={row.questionId} className="rounded border border-slate-700 bg-slate-800 p-3 text-sm sm:text-base">
              <p className="font-medium">
                {row.questionId}. {row.question}
              </p>
              <p className="text-slate-300">Answer: {row.selectedLabel}</p>
              <p className="text-slate-300">Score: {row.selectedScore}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-slate-700 bg-slate-900 p-4">
        <h2 className="mb-3 text-xl font-semibold">Save this result</h2>

        <label htmlFor="notes" className="mb-1 block text-sm font-medium">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          className="mb-4 w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none sm:text-base"
          placeholder="Any notes about your result..."
        />

        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email (optional; required to save)
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none sm:text-base"
          placeholder="you@example.com"
        />

        <button
          type="button"
          onClick={saveResult}
          disabled={isSaving}
          className="mt-4 w-full rounded bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : 'Save Result'}
        </button>

        {saveMessage && <p className="mt-2 text-sm text-slate-300">{saveMessage}</p>}
      </section>

      <section className="rounded-lg border border-slate-700 bg-slate-900 p-4">
        <h2 className="mb-3 text-xl font-semibold">Retrieve previous result by email</h2>
        <label htmlFor="retrieve-email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input
          id="retrieve-email"
          type="email"
          value={retrieveEmail}
          onChange={(event) => setRetrieveEmail(event.target.value)}
          className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none sm:text-base"
          placeholder="you@example.com"
        />

        <button
          type="button"
          onClick={retrieveResult}
          disabled={isRetrieving}
          className="mt-4 w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRetrieving ? 'Loading...' : 'Retrieve Result'}
        </button>

        {retrieveMessage && <p className="mt-2 text-sm text-slate-300">{retrieveMessage}</p>}

        {retrievedResult && (
          <div className="mt-4 rounded border border-slate-700 bg-slate-800 p-3">
            <p>
              Retrieved score: <strong>{retrievedResult.totalScore}</strong>
            </p>
            <p className="text-indigo-300">{retrievedResult.resultLabel}</p>
            <p className="mt-2 text-slate-300">Notes: {retrievedResult.notes || 'No notes provided.'}</p>
            <p className="mt-1 text-xs text-slate-400">
              Saved at: {new Date(retrievedResult.createdAt).toLocaleString()}
            </p>

            <div className="mt-3 space-y-2">
              {retrievedResult.breakdown.map((row) => (
                <div key={row.questionId} className="rounded border border-slate-700 px-2 py-1 text-sm">
                  {row.questionId}. {row.question} - {row.selectedScore} ({row.selectedLabel})
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={() => {
          setShowScorePage(false)
          setAnswers({})
          setNotes('')
          setEmail('')
          setSaveMessage('')
        }}
        className="w-full rounded border border-slate-500 px-4 py-2 font-semibold text-white hover:bg-slate-800"
      >
        Restart Quiz
      </button>
    </main>
  )
}
