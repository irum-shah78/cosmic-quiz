import { decrypt, encrypt } from '@/lib/encryption'
import type { CollectionConfig } from 'payload'

export const QuizResults: CollectionConfig = {
  slug: 'quiz-results',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'totalScore', 'createdAt'],
  },
  access: {
    create: () => true,
    read: () => true,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (!data || typeof data.notes !== 'string' || data.notes.length === 0) {
          return data
        }

        return {
          ...data,
          notes: encrypt(data.notes),
        }
      },
    ],
    afterRead: [
      ({ doc }) => {
        if (!doc || typeof doc.notes !== 'string' || doc.notes.length === 0) {
          return doc
        }

        return {
          ...doc,
          notes: decrypt(doc.notes),
        }
      },
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: false,
      index: true,
    },
    {
      name: 'totalScore',
      type: 'number',
      required: true,
      min: 0,
      max: 30,
    },
    {
      name: 'resultLabel',
      type: 'text',
      required: true,
    },
    {
      name: 'notes',
      type: 'textarea',
      required: false,
    },
    {
      name: 'breakdown',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'questionId',
          type: 'number',
          required: true,
        },
        {
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'selectedLabel',
          type: 'text',
          required: true,
        },
        {
          name: 'selectedScore',
          type: 'number',
          required: true,
        },
      ],
    },
  ],
}
