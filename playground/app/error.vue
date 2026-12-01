<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
</script>
<template><main data-testid="global-error">Global error {{ error.statusCode }} <button @click="clearError({ redirect: '/' })">Home</button></main></template>
