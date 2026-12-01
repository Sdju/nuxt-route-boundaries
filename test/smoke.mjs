// Acceptance tests: run against the built Nuxt playground.
import assert from 'node:assert/strict'
const origin = process.env.TEST_ORIGIN ?? 'http://localhost:3000'
const cases = [
  ['/catalog', 200, ['catalog-shell', 'catalog-index']],
  ['/catalog/phone', 200, ['catalog-shell', 'product']],
  ['/catalog/missing', 404, ['catalog-shell', 'catalog-not-found']],
  ['/catalog/invalid/deep/path', 404, ['catalog-shell', 'catalog-not-found']],
  ['/catalog/broken', 500, ['catalog-shell', 'catalog-error']],
  ['/catalog/electronics/missing', 404, ['catalog-shell', 'electronics-shell', 'electronics-not-found']],
  ['/catalog/electronics/broken', 500, ['catalog-shell', 'catalog-error'], ['electronics-shell']],
  ['/account/missing', 404, ['global-shell', 'account-not-found']],
  ['/unknown/deep/path', 404, ['global-error']],
]
for (const [path, status, markers, absent = []] of cases) {
  const response = await fetch(origin + path, { redirect: 'manual', headers: { accept: 'text/html' } })
  const html = await response.text()
  assert.equal(response.status, status, path + ': status')
  for (const marker of markers) assert.ok(html.includes('data-testid="' + marker + '"'), path + ': missing ' + marker)
  for (const marker of absent) assert.ok(!html.includes('data-testid="' + marker + '"'), path + ': unexpected ' + marker)
  console.log('PASS', path)
}
