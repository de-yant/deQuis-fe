<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppTable, { type AppColumn, type AppFilter } from '../../components/AppTable.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import { downloadCSV } from '../../utils/csv'

const students = ref<any[]>([])
const error = ref('')
const view = ref<'list' | 'grid'>('list')

const columns: AppColumn[] = [
  { key: 'nisn', label: 'NISN' },
  { key: 'name', label: 'Name' },
  { key: 'className', label: 'Class' },
  { key: 'active', label: 'Active', align: 'center', slot: 'active' }
]

const filters: AppFilter[] = [
  {
    key: 'active',
    label: 'Status',
    options: [
      { value: 'true', label: 'Active' },
      { value: 'false', label: 'Inactive' }
    ]
  }
]

function exportCSV() {
  downloadCSV(
    'students-dequis.csv',
    students.value,
    [
      { key: 'nisn', label: 'NISN' },
      { key: 'name', label: 'Name' },
      { key: 'className', label: 'Class' },
      { key: 'active', label: 'Active' }
    ]
  )
}

onMounted(async () => {
  try {
    const data = await api.get<any>('/admin/students')
    students.value = data.students
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <div>
    <AppHero
      title="Students"
      :subtitle="`Students data at school (${students.length})`"
      icon="users"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <div style="display: flex; justify-content: flex-end; margin-bottom: 10px">
      <AppButton size="sm" variant="ghost" @click="exportCSV">
        <AppIcon name="chart" :size="15" /> Export CSV
      </AppButton>
    </div>
    <AppTable
      :columns="columns"
      :rows="students"
      :filters="filters"
      :search-keys="['nisn', 'name', 'className']"
      search-placeholder="Search NISN, name, or class..."
      show-toggle
      page-size="5"
      v-model:view="view"
    >
      <template #active="{ value }">
        <AppBadge :variant="value ? 'completed' : 'locked'">{{ value ? 'Ya' : 'Tidak' }}</AppBadge>
      </template>
    </AppTable>
  </div>
</template>