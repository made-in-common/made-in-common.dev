<script setup lang="ts">
import type { Theme } from '#shared/theme'
import { defaultTheme, getOtherTheme, getStoredTheme, resolveTheme, themeStorageKey } from '#shared/theme'

const theme = ref<Theme>(defaultTheme)

function show(next: Theme) {
  theme.value = next
  setDocumentTheme(next)
}

function toggle() {
  const next = getOtherTheme(theme.value)
  show(next)
  const stored = getStoredTheme(next)
  try {
    if (stored) {
      localStorage.setItem(themeStorageKey, stored)
    }
    else {
      localStorage.removeItem(themeStorageKey)
    }
  }
  catch {
    // Storage can be unavailable, in which case the theme lasts until the page is reloaded.
  }
}

function followOtherTabs(event: StorageEvent) {
  if (event.key === themeStorageKey || event.key === null) {
    show(resolveTheme(event.newValue))
  }
}

onMounted(() => {
  theme.value = getDocumentTheme()
  window.addEventListener('storage', followOtherTabs)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', followOtherTabs)
})
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    aria-label="Dark theme"
    :aria-pressed="theme === 'dark'"
    @click="toggle"
  >
    <svg
      class="theme-toggle__icon theme-toggle__icon--light"
      viewBox="0 0 20 20"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="10"
        cy="10"
        r="4"
      />
      <path
        class="theme-toggle__rays"
        d="M10 1v3M10 16v3M1 10h3M16 10h3M3.64 3.64l2.12 2.12M14.24 14.24l2.12 2.12M3.64 16.36l2.12-2.12M14.24 5.76l2.12-2.12"
      />
    </svg>
    <svg
      class="theme-toggle__icon theme-toggle__icon--dark"
      viewBox="0 0 20 20"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M17 12.5A8 8 0 1 1 7.5 3a6.5 6.5 0 0 0 9.5 9.5Z" />
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle {
  --target: 2.75rem;
  --icon: 1.5rem;

  display: inline-grid;
  place-items: center;
  width: var(--target);
  height: var(--target);
  /* Hangs the button over the edge it sits against, so that the icon is what lines up with it. */
  margin-right: calc((var(--icon) - var(--target)) / 2);
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.theme-toggle__icon {
  width: var(--icon);
  height: var(--icon);
  fill: currentColor;
}

.theme-toggle__rays {
  stroke: currentColor;
  stroke-width: 2;
}

.theme-toggle__icon--dark,
:root[data-theme='dark'] .theme-toggle__icon--light {
  display: none;
}

:root[data-theme='dark'] .theme-toggle__icon--dark {
  display: block;
}

@media (hover: hover) and (pointer: fine) {
  .theme-toggle:hover {
    background: var(--ghost);
  }
}

@media (scripting: none) {
  .theme-toggle {
    display: none;
  }
}
</style>
