<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'

const open = defineModel<boolean>('open', { default: true })

withDefaults(defineProps<{ title?: string; width?: string }>(), { title: '', width: '480px' })

const emit = defineEmits<{ close: [] }>()

function close() {
  open.value = false
  emit('close')
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @click.self="close">
      <div class="modal" :style="{ maxWidth: width }" role="dialog" aria-modal="true">
        <div v-if="title" class="modal-head">
          <h3>{{ title }}</h3>
          <button class="modal-x" aria-label="Close" @click="close">
            <AppIcon name="x" :size="18" />
          </button>
        </div>
        <div v-else class="modal-float-x">
          <button class="modal-x" aria-label="Close" @click="close">
            <AppIcon name="x" :size="18" />
          </button>
        </div>
        <div class="modal-body">
          <slot />
        </div>
        <div v-if="$slots.footer" class="modal-foot">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 100;
}
.modal {
  width: 100%;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
}
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  background: var(--card);
  border-radius: 16px 16px 0 0;
  z-index: 1;
}
.modal-head h3 { font-size: 1.05rem; }
.modal-float-x { padding: 10px 10px 0; text-align: right; }
.modal-x {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  padding: 0;
  border-radius: 8px;
}
.modal-body { padding: 20px; }
.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid var(--border);
}
</style>
