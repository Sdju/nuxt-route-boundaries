<script setup lang="ts">
const count = ref(0)
</script>
<template>
  <section data-testid="catalog-shell">
    <h1>Catalog</h1>
    <button data-testid="shell-counter" @click="count++">Counter: {{ count }}</button>
    <nav>
      <NuxtLink to="/catalog">Index</NuxtLink> ·
      <NuxtLink to="/catalog/phone">Product</NuxtLink> ·
      <NuxtLink to="/catalog/missing">Missing</NuxtLink> ·
      <NuxtLink to="/catalog/broken">Broken</NuxtLink> ·
      <NuxtLink to="/catalog/invalid/deep/path">Unknown path</NuxtLink> ·
      <NuxtLink to="/catalog/electronics/missing">Nested missing</NuxtLink> ·
      <NuxtLink to="/catalog/electronics/broken">Nested broken</NuxtLink>
    </nav>
    <NuxtPage />
  </section>
</template>
