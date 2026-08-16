<script setup lang="ts">
import { useModalStore } from '../stores/modal'
import AppModal from './AppModal.vue'

const store = useModalStore()
</script>

<template>
  <template v-for="m in store.modals" :key="m.id">
    <AppModal
      :open="true"
      :title="m.title ?? ''"
      :width="m.width ?? '480px'"
      @close="store.closeModal(m.id)"
    >
      <component :is="m.component" v-bind="m.props ?? {}" @close="store.closeModal(m.id)" />
    </AppModal>
  </template>
</template>
