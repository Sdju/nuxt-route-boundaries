// Pure transformation: no Nuxt or filesystem dependencies. Paths are based on
// the scanned Vue Router records, not on URL string guessing at runtime.
const markers = new Set(['error.vue', 'not-found.vue'])
const basename = file => file?.replace(/\\/g, '/').split('/').at(-1)
const trim = path => path.replace(/^\/+|\/+$/g, '')
const staticScope = path => path.split('/').every(s => /^[\w-]+$/.test(s))
const catchAll = path => /(?:^|\/)\:[^/]+\(\.\*\)[*+]?\/?$/.test(path)
const join = (base, part) => [base, part].filter(Boolean).join('/')

/**
 * Mutates a scanned route tree in place. Adapter creates generated page files.
 * MVP: static directories, ordinary relative child routes, no aliases/redirects
 * on moved records. Explicit parent pages are preserved outside the boundary.
 */
export function transformPages(pages, adapter, options = {}) {
  const generateCatchAll = options.catchAll !== false
  const warn = options.warn ?? (() => {})
  function visit(records, base = '', top = true) {
    for (const record of records) {
      if (record.children?.length) {
        visit(record.children, join(base, trim(record.path)), false)
      }
    }
    const groups = new Map()
    for (const record of records) {
      const marker = basename(record.file)
      if (!markers.has(marker)) continue
      const pieces = trim(record.path).split('/')
      if (pieces.at(-1) !== marker.slice(0, -4)) continue
      const scope = pieces.slice(0, -1).join('/')
      const full = join(base, scope)
      // Root special files and dynamic scopes intentionally remain untouched.
      if (!full || !staticScope(full) || (!top && record.path.startsWith('/')) || record.children?.length) {
        warn('Ignoring unsupported boundary marker ' + record.file)
        continue
      }
      const group = groups.get(scope) ?? { markers: [], handlers: {} }
      if (group.handlers[marker]) throw new Error('Duplicate ' + marker + ' in ' + full)
      group.markers.push(record)
      group.handlers[marker] = record.file
      groups.set(scope, group)
    }
    // Deeper flat scopes become child routes of shallower scopes.
    for (const [scope, group] of [...groups].sort(([a], [b]) => b.length - a.length)) {
      const full = join(base, scope)
      const belongs = record => {
        const p = trim(record.path)
        return !scope || p === scope || p.startsWith(scope + '/')
      }
      const selected = records.filter(r => belongs(r) && !group.markers.includes(r))
      if (selected.some(r => r.alias || r.redirect || (!top && r.path.startsWith('/')))) {
        warn('Skipping ' + full + ': aliases, redirects and absolute child paths are not supported')
        continue
      }
      // An explicit parent is normally handled by the recursive visit above.
      // A custom route tree containing both a same-path parent and flat siblings
      // is ambiguous; leave it alone rather than silently changing semantics.
      if (scope && selected.some(r => trim(r.path) === scope && r.children?.length)) {
        warn('Skipping ambiguous route group ' + full)
        continue
      }
      const children = selected.map(record => ({
        ...record,
        path: scope ? trim(record.path).slice(scope.length).replace(/^\//, '') : record.path,
      }))
      if (generateCatchAll && group.handlers['not-found.vue'] && !children.some(r => catchAll(r.path))) {
        children.push({
          name: '__nrb_' + full.replace(/[^\w]/g, '_') + '_catchall',
          path: ':__nrbRest(.*)*',
          file: adapter.catchAllFile(),
        })
      }
      if (!children.length) continue
      const removed = new Set([...selected, ...group.markers])
      const insertAt = records.findIndex(r => removed.has(r))
      const wrapper = {
        path: top ? '/' + scope : scope,
        file: adapter.boundaryFile(full, {
          notFound: group.handlers['not-found.vue'],
          error: group.handlers['error.vue'],
        }),
        children,
      }
      const remaining = records.filter(r => !removed.has(r))
      remaining.splice(insertAt, 0, wrapper)
      records.splice(0, records.length, ...remaining)
    }
  }
  visit(pages)
  return pages
}
