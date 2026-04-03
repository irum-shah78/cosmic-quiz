import type { CollectionConfig } from 'payload'

export const Quizzes: CollectionConfig = {
  slug: 'quizzes',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'questions',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'questionId',
          type: 'number',
          required: true,
        },
        {
          name: 'prompt',
          type: 'text',
          required: true,
        },
        {
          name: 'options',
          type: 'array',
          required: true,
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'score',
              type: 'number',
              required: true,
              min: 0,
              max: 3,
            },
          ],
          minRows: 4,
          maxRows: 4,
        },
      ],
      minRows: 10,
      maxRows: 10,
    },
    {
      name: 'resultBands',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'minScore',
          type: 'number',
          required: true,
        },
        {
          name: 'maxScore',
          type: 'number',
          required: true,
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
      minRows: 4,
      maxRows: 4,
    },
  ],
}
