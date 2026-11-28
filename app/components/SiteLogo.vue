<script setup lang="ts">
import { LOGO_SIZE, logoShapes } from '#shared/logo'
</script>

<template>
  <svg
    class="logo"
    :viewBox="`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`"
    :width="LOGO_SIZE"
    :height="LOGO_SIZE"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-for="(shape, index) in logoShapes"
      :key="index"
      :d="shape.d"
      :class="`logo__${shape.tone}`"
    />
  </svg>
</template>

<style scoped>
.logo {
  display: block;
  height: auto;
}

.logo__ink {
  fill: var(--ink);
}

.logo__signal {
  fill: var(--signal);
}
</style>
