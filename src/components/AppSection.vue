<script setup lang="ts">
import AppIcon, { type IconName } from './AppIcon.vue'

withDefaults(
  defineProps<{
    title?: string
    icon?: IconName
  }>(),
  { title: '', icon: undefined }
)
</script>

<template>
  <section class="app-section">
    <div v-if="title || $slots.action" class="section-top">
      <h3 v-if="title || icon" class="section-title">
        <AppIcon v-if="icon" :name="icon" :size="16" />
        {{ title }}
      </h3>
      <div v-if="$slots.action" class="section-action">
        <slot name="action" />
      </div>
    </div>
    <div class="section-body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.app-section {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px;
}

.section-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--text);
}

.section-action {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-body { display: flex; flex-direction: column; }
</style>
