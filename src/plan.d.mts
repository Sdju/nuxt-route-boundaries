import type { NuxtPage } from '@nuxt/schema'
export interface Adapter {
  boundaryFile(scope: string, handlers: { notFound?: string; error?: string }): string
  catchAllFile(): string
}
export function transformPages(pages: NuxtPage[], adapter: Adapter, options?: { catchAll?: boolean; warn?: (message: string) => void }): NuxtPage[]
