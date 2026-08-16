<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'available' | 'locked' | 'in_progress' | 'completed' | 'expired' | 'neutral'
    size?: 'sm' | 'md'
  }>(),
  { variant: 'neutral', size: 'sm' }
)
</script>

<template>
  <span class="app-badge" :class="[variant, size]">
    <slot />
  </span>
</template>

<style scoped>
.app-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.app-badge.sm { padding: 2px 8px; font-size: 0.72rem; }
.app-badge.md { padding: 4px 12px; font-size: 0.82rem; }

.app-badge.available { background: var(--chip-available); color: var(--success); }
.app-badge.locked { background: var(--chip-locked); color: var(--muted); }
.app-badge.in_progress { background: var(--chip-inprogress); color: var(--warning); }
.app-badge.completed { background: var(--chip-completed); color: var(--success); }
.app-badge.expired { background: var(--chip-expired); color: var(--danger); }
.app-badge.neutral { background: var(--input-bg); color: var(--muted); border: 1px solid var(--border); }
</style>
