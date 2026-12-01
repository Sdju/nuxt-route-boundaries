<script setup lang="ts">
const route = useRoute()
definePageMeta({ key: route => route.path })
if (route.params.slug === 'broken') throw createError({ statusCode: 500, statusMessage: 'Demo failure' })
notFound()
</script>
<template><div /></template>
