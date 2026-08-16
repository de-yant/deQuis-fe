<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'

const theme = ref<'dark' | 'light'>('dark')

function apply() {
  document.documentElement.setAttribute('data-theme', theme.value)
  localStorage.setItem('dequis_theme', theme.value)
}

function toggle() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  apply()
}

onMounted(() => {
  const saved = localStorage.getItem('dequis_theme')
  if (saved === 'light' || saved === 'dark') {
    theme.value = saved
    apply()
  }
})
</script>

<template>
  <button class="theme-toggle" :title="theme === 'dark' ? 'Mode terang' : 'Mode gelap'" @click="toggle">
    <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="20" />
  </button>
</template>
