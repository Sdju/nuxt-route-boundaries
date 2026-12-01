import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { addImports, createResolver, defineNuxtModule, extendPages, useLogger } from '@nuxt/kit'
import { transformPages } from './plan.mjs'

export interface ModuleOptions {
  /** Add a wildcard route when a subtree declares not-found.vue. */
  catchAll: boolean
  /** Enable the experimental Nuxt 4.7 SSR boundary implementation. */
  ssr: boolean
}

function writeIfChanged(path: string, source: string) {
  try { if (readFileSync(path, 'utf8') === source) return } catch { /* new file */ }
  writeFileSync(path, source)
}
const importPath = (path: string) => JSON.stringify(path.replace(/\\/g, '/'))

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-route-boundaries',
    configKey: 'routeBoundaries',
    compatibility: { nuxt: '>=4.7.0 <5' },
  },
  defaults: { catchAll: true, ssr: true },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)
    const logger = useLogger('nuxt-route-boundaries')
    if (options.ssr) nuxt.options.experimental.ssrErrorBoundary = true
    addImports({ name: 'notFound', from: resolver.resolve('./runtime/not-found') })
    const folder = join(nuxt.options.buildDir, 'route-boundaries')
    const runtime = resolver.resolve('./runtime/RouteBoundary.vue')
    extendPages(pages => {
      mkdirSync(folder, { recursive: true })
      transformPages(pages, {
        boundaryFile(scope: string, handlers: { notFound?: string; error?: string }) {
          const id = createHash('sha256').update(scope).digest('hex').slice(0, 16)
          const path = join(folder, `boundary-${id}.vue`)
          const source = `<script setup>\nimport RouteBoundary from ${importPath(runtime)}\n${handlers.notFound ? `import NotFoundView from ${importPath(handlers.notFound)}` : 'const NotFoundView = undefined'}\n${handlers.error ? `import ErrorView from ${importPath(handlers.error)}` : 'const ErrorView = undefined'}\n</script>\n<template>\n  <RouteBoundary :not-found-view="NotFoundView" :error-view="ErrorView">\n    <NuxtPage />\n  </RouteBoundary>\n</template>\n`
          writeIfChanged(path, source)
          return path
        },
        catchAllFile() {
          return resolver.resolve('./runtime/CatchAll.vue')
        },
      }, { catchAll: options.catchAll, warn: (message: string) => logger.warn(message) })
    })
  },
})
