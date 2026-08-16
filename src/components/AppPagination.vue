<script setup lang="ts">
import { computed } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    total: number
    pageSize?: number
  }>(),
  { pageSize: 10 }
)

const page = defineModel<number>('page', { default: 1 })

const totalPages = computed(() =>
  props.pageSize > 0 ? Math.max(1, Math.ceil(props.total / props.pageSize)) : 1
)

const shown = computed(() => props.pageSize > 0 && props.total > props.pageSize)
</script>

<template>
  <div v-if="shown" class="table-pagination">
    <AppButton size="sm" :disabled="page <= 1" title="Previous" class="icon-btn" @click="page--">
      <AppIcon name="arrow-left" :size="16" />
    </AppButton>
    <span class="muted">Page {{ page }} of {{ totalPages }} · {{ total }} items</span>
    <AppButton size="sm" :disabled="page >= totalPages" title="Berikutnya" class="icon-btn" @click="page++">
      <AppIcon name="arrow-right" :size="16" />
    </AppButton>
  </div>
</template>

<style scoped>
.table-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  padding-top: 4px;
}
.icon-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
