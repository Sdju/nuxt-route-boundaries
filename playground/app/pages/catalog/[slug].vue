<script setup lang="ts">
const route = useRoute()
definePageMeta({ key: route => route.path })
if (route.params.slug === 'broken') throw createError({ statusCode: 500, statusMessage: 'Demo failure' })
if (route.params.slug !== 'phone') notFound()
</script>
<template><p data-testid="product">Phone</p></template>
