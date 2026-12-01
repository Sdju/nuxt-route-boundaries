<script setup lang="ts">
const props = defineProps<{ error: unknown }>()
throw props.error
</script>
<template><div /></template>
