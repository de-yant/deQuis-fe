<script setup lang="ts">
import AppModal from './AppModal.vue'
import AppButton from './AppButton.vue'

withDefaults(
  defineProps<{
    title?: string
    message?: string
    confirmText?: string
    danger?: boolean
    onConfirm?: () => void
  }>(),
  {
    title: 'Confirmation',
    message: 'Are you sure you want to continue?',
    confirmText: 'Yes, Continue',
    danger: false
  }
)

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <AppModal :title="title" width="400px" @close="emit('close')">
    <p style="color: var(--muted)">{{ message }}</p>
    <template #footer>
      <AppButton @click="emit('close')">Cancel</AppButton>
      <AppButton :variant="danger ? 'danger' : 'primary'" @click="onConfirm?.(); emit('close')">
        {{ confirmText }}
      </AppButton>
    </template>
  </AppModal>
</template>
