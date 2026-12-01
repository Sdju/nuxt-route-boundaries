import { createError } from '#imports'

/** Signal an expected missing resource without entering global error state. */
export function notFound(message = 'Not Found'): never {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', message })
}
