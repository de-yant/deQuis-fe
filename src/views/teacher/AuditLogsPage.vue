<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'

const logs = ref<any[]>([])
const loading = ref(true)
const error = ref('')

const columns: AppColumn[] = [
  { key: 'createdAt', label: 'Time', slot: 'time' },
  { key: 'userName', label: 'User' },
  { key: 'action', label: 'Action' },
  { key: 'entity', label: 'Entity' },
  { key: 'detail', label: 'Details' }
]

function fmt(iso: string | null) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })
}

onMounted(async () => {
  try {
    const data = await api.get<{ logs: any[] }>('/admin/audit-logs')
    logs.value = data.logs
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <AppHero title="Audit Log" subtitle="Important change history by teachers/admins" icon="list" />
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading log...</p>
    <AppTable :columns="columns" :rows="logs">
      <template #time="{ value }">
        <span class="muted">{{ fmt(value) }}</span>
      </template>
      <template #action="{ value }">
        <span class="chip" :class="value === 'DELETE' ? 'expired' : value === 'CREATE' ? 'completed' : 'available'">{{ value }}</span>
      </template>
    </AppTable>
  </div>
</template>
