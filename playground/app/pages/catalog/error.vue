<script setup lang="ts">
defineProps<{ error?: unknown; reset: () => void }>()
</script>
<template><main data-testid="catalog-error"><h2>Catalog unavailable</h2><button @click="reset">Retry</button><NuxtLink to="/catalog">Back</NuxtLink></main></template>
