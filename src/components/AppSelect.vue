<script setup lang="ts">
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'

export interface SelectOption {
  value: string | number
  label: string
}

const props = withDefaults(
  defineProps<{
    options: SelectOption[]
    placeholder?: string
    disabled?: boolean
  }>(),
  { placeholder: '-- Select --', disabled: false }
)

const model = defineModel<string | number>({ default: '' })
const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const selectedLabel = computed(() => {
  const opt = props.options.find((o) => o.value === model.value)
  return opt?.label || ''
})

function select(value: string | number) {
  model.value = value
  open.value = false
}

function onDocClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div class="app-select" ref="rootRef">
    <button type="button" class="app-select-btn" :disabled="disabled" @click="open = !open">
      <span class="app-select-label" :class="{ placeholder: !model }">
        {{ selectedLabel || placeholder }}
      </span>
      <AppIcon name="arrow-right" :size="16" class="chevron" :style="{ transform: 'rotate(90deg)' }" />
    </button>
    <div v-if="open" class="app-select-menu">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        class="app-select-item"
        :class="{ active: model === opt.value }"
        @click="select(opt.value)"
      >
        <span>{{ opt.label }}</span>
        <AppIcon v-if="model === opt.value" name="check" :size="16" />
      </button>
      <div v-if="!options.length" class="muted app-select-empty">No options</div>
    </div>
  </div>
</template>

<style scoped>
.app-select { position: relative; }
.app-select-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 2px solid var(--border);
  background: var(--input-bg);
  color: var(--text);
  font-size: 1rem;
  text-align: left;
}
.app-select-btn:focus { outline: none; border-color: var(--primary); }
.app-select-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.app-select-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.app-select-label.placeholder { color: var(--muted); }
.chevron { color: var(--muted); }

.app-select-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  z-index: 30;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 6px;
  max-height: 240px;
  overflow-y: auto;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}
.app-select-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  text-align: left;
}
.app-select-item:hover { background: var(--hover); }
.app-select-item.active { color: var(--primary); font-weight: 600; }
.app-select-empty { padding: 12px; text-align: center; font-size: 0.85rem; }
</style>
