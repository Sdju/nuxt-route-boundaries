<script setup lang="ts">
import type { Component } from 'vue'
import { setResponseStatus, useRequestEvent } from '#imports'
import { NuxtErrorBoundary } from '#components'
import RethrowError from './RethrowError.vue'

const props = defineProps<{ notFoundView?: Component; errorView?: Component }>()
const event = useRequestEvent()

function statusOf(error: unknown): number {
  const value = error as { statusCode?: unknown; status?: unknown } | null
  const code = value?.statusCode ?? value?.status
  return typeof code === 'number' && Number.isInteger(code) && code >= 400 && code <= 599 ? code : 500
}
function fallback(error: unknown): Component | undefined {
  return statusOf(error) === 404 ? props.notFoundView ?? props.errorView : props.errorView
}
function onError(error: unknown) {
  if (import.meta.server && event && fallback(error)) {
    setResponseStatus(event, statusOf(error))
  }
}
</script>

<template>
  <NuxtErrorBoundary @error="onError">
    <slot />
    <template #error="{ error, clearBoundaryError }">
      <component
        :is="fallback(error)"
        v-if="fallback(error)"
        :error="error"
        :reset="clearBoundaryError"
      />
      <!-- Experimental: exceptions in the fallback should bubble to an outer
           boundary. Validate with the nested-boundary integration tests. -->
      <RethrowError v-else :error="error" />
    </template>
  </NuxtErrorBoundary>
</template>
