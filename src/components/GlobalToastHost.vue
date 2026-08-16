<script setup lang="ts">
import { useToastStore } from '../stores/toast'
import AppIcon, { type IconName } from './AppIcon.vue'

const store = useToastStore()

const typeMap: Record<string, { icon: IconName; color: string }> = {
  success: { icon: 'check-circle', color: 'var(--success)' },
  error: { icon: 'x-circle', color: 'var(--danger)' },
  info: { icon: 'info', color: 'var(--primary)' },
  warning: { icon: 'alert', color: 'var(--warning)' }
}
</script>

<template>
  <div class="toast-host">
    <TransitionGroup name="toast">
      <div v-for="t in store.toasts" :key="t.id" class="toast">
        <div class="toast-icon" :style="{ color: typeMap[t.type]?.color }">
          <AppIcon :name="typeMap[t.type]?.icon || 'info'" :size="22" />
        </div>
        <div class="toast-body">
          <div class="toast-title">{{ t.title }}</div>
          <div v-if="t.message" class="toast-message">{{ t.message }}</div>
        </div>
        <button class="toast-close" aria-label="Close" @click="store.remove(t.id)">
          <AppIcon name="x" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  top: 74px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 20px;
  background: var(--card);
  border: 1px solid var(--border);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.28);
}

.toast-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--input-bg);
}

.toast-body { flex: 1; min-width: 0; }
.toast-title { font-weight: 700; font-size: 0.92rem; }
.toast-message { color: var(--muted); font-size: 0.82rem; margin-top: 2px; }

.toast-close {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--muted);
  border-radius: 8px;
}
.toast-close:hover { background: var(--hover); color: var(--text); }

.toast-enter-active { transition: all 0.35s cubic-bezier(0.21, 1.02, 0.73, 1); }
.toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from { opacity: 0; transform: translateY(-24px) scale(0.96); }
.toast-leave-to { opacity: 0; transform: translateY(-24px) scale(0.96); }
.toast-move { transition: transform 0.3s ease; }
</style>
