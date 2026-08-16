<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(defineProps<{ modelValue?: 'list' | 'grid' }>(), { modelValue: 'list' })

const emit = defineEmits<{ 'update:modelValue': [value: 'list' | 'grid'] }>()
</script>

<template>
  <div class="view-toggle">
    <button
      class="view-toggle-btn"
      :class="{ active: modelValue === 'list' }"
      title="List view"
      @click="emit('update:modelValue', 'list')"
    >
      <AppIcon name="list" :size="16" />
    </button>
    <button
      class="view-toggle-btn"
      :class="{ active: modelValue === 'grid' }"
      title="Grid view"
      @click="emit('update:modelValue', 'grid')"
    >
      <AppIcon name="grid" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.view-toggle {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.view-toggle-btn {
  width: 32px;
  height: 30px;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
}
.view-toggle-btn.active {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
}
</style>
