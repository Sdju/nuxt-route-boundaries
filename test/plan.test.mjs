import { test } from 'node:test'
import assert from 'node:assert/strict'
import { transformPages } from '../src/plan.mjs'
const page = (path, file, extra = {}) => ({ path, file: '/app/pages/' + file, ...extra })
const adapter = { boundaryFile: scope => 'generated/' + scope + '.vue', catchAllFile: () => 'generated/catch.vue' }

test('explicit parent survives; markers are removed and wildcard is generated', () => {
  const records = [page('/catalog', 'catalog.vue', { children: [page('', 'catalog/index.vue', { name: 'catalog' }), page(':slug', 'catalog/[slug].vue', { name: 'catalog-slug' }), page('not-found', 'catalog/not-found.vue'), page('error', 'catalog/error.vue')] })]
  transformPages(records, adapter)
  assert.equal(records[0].file, '/app/pages/catalog.vue')
  const [boundary] = records[0].children
  assert.equal(boundary.path, '')
  assert.deepEqual(boundary.children.map(r => r.path), ['', ':slug', ':__nrbRest(.*)*'])
  assert.equal(boundary.children[1].name, 'catalog-slug')
})
test('flat directories become nested route groups without changing names or metadata', () => {
  const records = [page('/', 'index.vue'), page('/account', 'account/index.vue', { name: 'account', meta: { layout: 'default' } }), page('/account/not-found', 'account/not-found.vue'), page('/accounts', 'accounts.vue')]
  transformPages(records, adapter)
  assert.deepEqual(records.map(r => r.path), ['/', '/account', '/accounts'])
  assert.equal(records[1].children[0].path, '')
  assert.equal(records[1].children[0].name, 'account')
  assert.equal(records[1].children[0].meta.layout, 'default')
})
test('deeper flat scope is nested inside shallower scope', () => {
  const records = [page('/catalog/not-found', 'catalog/not-found.vue'), page('/catalog/electronics/not-found', 'catalog/electronics/not-found.vue'), page('/catalog/electronics/:slug', 'catalog/electronics/[slug].vue')]
  transformPages(records, adapter)
  assert.equal(records[0].path, '/catalog')
  assert.equal(records[0].children[0].path, 'electronics')
  assert.equal(records[0].children[0].children[0].path, ':slug')
})
test('does not add a second explicit wildcard', () => {
  const records = [page('/catalog/not-found', 'catalog/not-found.vue'), page('/catalog/:path(.*)*', 'catalog/[...path].vue')]
  transformPages(records, adapter)
  assert.equal(records[0].children.length, 1)
})
test('catchAll option and ordinary routes are respected', () => {
  const records = [page('/not-found', 'not-found.vue'), page('/catalog/not-found', 'catalog/not-found.vue'), page('/catalog/:slug', 'catalog/[slug].vue')]
  transformPages(records, adapter, { catchAll: false })
  assert.equal(records[0].path, '/not-found')
  assert.equal(records[1].children.length, 1)
})
test('dynamic scopes and aliases are not rewritten', () => {
  const records = [page('/users/:id/not-found', 'users/[id]/not-found.vue'), page('/catalog/not-found', 'catalog/not-found.vue'), page('/catalog', 'catalog/index.vue', { alias: '/shop' })]
  const before = structuredClone(records)
  const warnings = []
  transformPages(records, adapter, { warn: msg => warnings.push(msg) })
  assert.deepEqual(records, before)
  assert.equal(warnings.length, 2)
})
test('repeat transformation is idempotent', () => {
  const records = [page('/catalog/not-found', 'catalog/not-found.vue'), page('/catalog/:slug', 'catalog/[slug].vue')]
  transformPages(records, adapter)
  const first = structuredClone(records)
  transformPages(records, adapter)
  assert.deepEqual(records, first)
})
