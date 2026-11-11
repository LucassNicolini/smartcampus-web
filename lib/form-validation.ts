import type { ZodErrorMap } from 'zod'

export const formErrorMap: ZodErrorMap = (issue) => ({
  message:
    issue.code === 'invalid_type' && issue.received === 'undefined'
      ? 'Preencha este campo.'
      : 'Revise o valor informado.',
})
