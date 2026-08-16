<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'danger' | 'success'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    block?: boolean
    disabled?: boolean
    type?: 'button' | 'submit'
  }>(),
  { variant: 'ghost', size: 'md', loading: false, block: false, disabled: false, type: 'button' }
)
</script>

<template>
  <button
    :type="type"
    class="app-btn"
    :class="[variant, size, { block, loading }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="spinner" aria-hidden="true" />
    <slot v-else />
  </button>
</template>

<style scoped>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font: inherit;
  font-weight: 600;
  cursor: ptster;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--text);
  border-radius: 10px;
  transition: transform 0.12s ease, background 0.12s ease, filter 0.12s ease;
}
.app-btn:hover:not(:disabled) { background: var(--hover); }
.app-btn:active:not(:disabled) { transform: scale(0.97); }
.app-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.app-btn.primary {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  border: none;
  color: #fff;
}
.app-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  filter: brightness(1.1);
}
.app-btn.danger { border-color: var(--danger); color: var(--danger); }
.app-btn.success { border-color: var(--success); color: var(--success); }

.app-btn.sm { padding: 6px 12px; font-size: 0.85rem; }
.app-btn.md { padding: 10px 18px; }
.app-btn.lg { padding: 14px 24px; font-size: 1.05rem; }
.app-btn.block { width: 100%; }

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
