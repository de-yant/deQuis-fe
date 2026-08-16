<script setup lang="ts">
import AppIcon, { type IconName } from './AppIcon.vue'
import AppButton from './AppButton.vue'

withDefaults(
  defineProps<{
    title?: string
    message?: string
    icon?: IconName
    code?: string
    retryable?: boolean
    full?: boolean
  }>(),
  {
    title: 'An Error Occurred',
    message: 'An unexpected error occurred. Please try again.',
    icon: 'alert',
    code: '',
    retryable: true,
    full: false
  }
)

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="app-error" :class="{ full }">
    <div class="app-error-icon">
      <AppIcon :name="icon" :size="40" />
    </div>
    <div v-if="code" class="app-error-code">{{ code }}</div>
    <h1>{{ title }}</h1>
    <p class="muted app-error-msg">{{ message }}</p>
    <div class="app-error-actions">
      <slot />
      <AppButton v-if="retryable" variant="primary" @click="emit('retry')">
        <AppIcon name="play" :size="16" /> Retry
      </AppButton>
    </div>
  </div>
</template>

<style scoped>
.app-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 20px;
  gap: 6px;
}
.app-error.full {
  min-height: 100vh;
  padding: 24px;
}
.app-error-icon {
  width: 84px;
  height: 84px;
  border-radius: 22px;
  display: grid;
  place-items: center;
  background: var(--input-bg);
  border: 1px solid var(--border);
  color: var(--danger);
  margin-bottom: 12px;
}
.app-error-code {
  font-size: 2.6rem;
  font-weight: 800;
  letter-spacing: 2px;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.app-error h1 { font-size: 1.4rem; }
.app-error-msg { max-width: 420px; }
.app-error-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 16px;
}
</style>
