# nuxt-route-boundaries

Experimental Nuxt 4.7+ module for segment-local 404 and error views, inspired by Next.js App Router. **0.1.0-alpha.0 is a proof of concept, not production-ready.**

Uses extendPages and experimental SSR-capable NuxtErrorBoundary ([upstream PR](https://github.com/nuxt/nuxt/pull/36990)) to preserve parent pages and layouts.

## Usage

The package is not published to npm. Clone this repository, run npm install, npm test and npm run dev. To install in another project, run npm pack and install the resulting tarball.

```ts
export default defineNuxtConfig({
  modules: ['nuxt-route-boundaries'],
  routeBoundaries: { ssr: true, catchAll: true },
})
```

```text
app/
├── error.vue
└── pages/
    ├── catalog.vue
    └── catalog/
        ├── index.vue
        ├── [slug].vue
        ├── not-found.vue
        └── error.vue
```

The optional parent catalog.vue renders NuxtPage. Local markers are removed from ordinary routing. In a child page, call notFound() or explicitly throw the error returned by useFetch/useAsyncData. Local error views receive error and reset props. Reset clears the boundary, not fetch caches.

## Design

src/plan.mjs independently transforms route records; src/module.ts generates wrappers in the Nuxt build directory. Each wrapper renders a native NuxtErrorBoundary around NuxtPage. A 404 selects not-found.vue or error.vue; other exceptions select error.vue. Unhandled exceptions are rethrown toward enclosing boundaries. Generated catch-all routes throw 404. Local fallbacks set HTTP status during buffered SSR, not client navigation.

## Tests

```sh
npm test
npm run dev
npm run build
npm run dev:build
node playground/.output/server/index.mjs
# separate terminal
npm run test:smoke
```

Manual browser test: visit /catalog/phone, increment the catalog counter, navigate to /catalog/missing and back. The counter should persist. Check hydration after a direct SSR load of /catalog/missing and nested propagation at /catalog/electronics/broken.

## Known limits

Static scopes only; ordinary dynamic leaves supported. Dynamic marker scopes, root markers, aliases, redirects and absolute child routes are not supported. Generated wrappers change route.matched and component depth. Restart dev server after adding/removing markers. Layout metadata on a leaf does not automatically apply to generated catch-all routes. Advanced route groups, Nuxt Layers, i18n, transitions, keepalive, typed routes and prerendering need further work. Middleware, validation, plugin startup, showError and server API errors are outside scope. Already-flushed responses cannot change status.

Seven pure planner tests passed locally. Nuxt dependencies could not be downloaded in the authoring environment, so build, SSR, hydration, layout preservation and nested rethrow are not verified. Smoke tests are acceptance criteria, not evidence of a passing runtime. Verify nested rethrow first. The experimental SSR feature is enabled by default; set ssr:false for client-only operation.

No npm name availability or credentials verified. License intentionally unset (UNLICENSED) until the owner selects one. Do not publish automatically.
