<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppTable, { type AppColumn, type AppFilter } from '../../components/AppTable.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import { downloadCSV } from '../../utils/csv'

const results = ref<any[]>([])
const error = ref('')
const view = ref<'list' | 'grid'>('list')

const columns: AppColumn[] = [
  { key: 'studentName', label: 'Students' },
  { key: 'quizTitle', label: 'Quizzes' },
  { key: 'subjectName', label: 'Subjects' },
  { key: 'score', label: 'Score', align: 'center' },
  { key: 'points', label: 'Points', align: 'center' },
  { key: 'status', label: 'Status', align: 'center', slot: 'status' }
]

const statusChip: Record<string, string> = {
  COMPLETED: 'completed',
  STARTED: 'in_progress',
  EXPIRED: 'expired',
  CANCELLED: 'locked'
}

function exportCSV() {
  downloadCSV(
    'hasil-dequis.csv',
    results.value,
    [
      { key: 'studentNisn', label: 'NISN' },
      { key: 'studentName', label: 'Students' },
      { key: 'quizTitle', label: 'Quizzes' },
      { key: 'subjectName', label: 'Subjects' },
      { key: 'score', label: 'Score' },
      { key: 'points', label: 'Points' },
      { key: 'status', label: 'Status' }
    ]
  )
}

const filters: AppFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'COMPLETED', label: 'Done' },
      { value: 'STARTED', label: 'In progress' },
      { value: 'EXPIRED', label: 'Expired' },
      { value: 'CANCELLED', label: 'Dibatalkan' }
    ]
  },
  {
    key: 'subjectName',
    label: 'Subjects',
    options: []
  }
]

onMounted(async () => {
  try {
    const data = await api.get<any>('/admin/results')
    results.value = data.attempts
    const subjects = [...new Set(results.value.map((a) => a.subjectName).filter(Boolean))]
    const subjectFilter = filters.find((f) => f.key === 'subjectName')
    if (subjectFilter) {
      subjectFilter.options = subjects.map((s) => ({ value: s, label: s }))
    }
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <div>
    <AppHero
      title="Results"
      :subtitle="`Attempts and student scores (${results.length})`"
      icon="list"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <div style="display: flex; justify-content: flex-end; margin-bottom: 10px">
      <AppButton size="sm" variant="ghost" @click="exportCSV">
        <AppIcon name="chart" :size="15" /> Export CSV
      </AppButton>
    </div>
    <AppTable
      :columns="columns"
      :rows="results"
      :filters="filters"
      :search-keys="['studentName', 'quizTitle', 'subjectName']"
      search-placeholder="Search student, quiz, or subject..."
      show-toggle
      page-size="5"
      v-model:view="view"
    >
      <template #status="{ value }">
        <AppBadge :variant="statusChip[value] || 'locked'">{{ value }}</AppBadge>
      </template>
    </AppTable>
  </div>
</template>