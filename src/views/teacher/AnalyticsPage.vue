<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'

const overview = ref<{ stats: any; perQuiz: any[] } | null>(null)
const perQuestion = ref<any[]>([])
const loading = ref(true)
const error = ref('')

const quizColumns: AppColumn[] = [
  { key: 'title', label: 'Quizzes' },
  { key: 'count', label: 'Attempt', align: 'center' },
  { key: 'avg', label: 'Rata-rata', align: 'center' }
]

const qColumns: AppColumn[] = [
  { key: 'question', label: 'Question' },
  { key: 'total', label: 'Answered', align: 'center' },
  { key: 'correct', label: 'Correct', align: 'center' },
  { key: 'accuracy', label: 'Accuracy', align: 'center' }
]

function accClass(v: number) {
  return v >= 70 ? 'completed' : v >= 40 ? 'in_progress' : 'expired'
}

onMounted(async () => {
  try {
    const [o, q] = await Promise.all([
      api.get<any>('/admin/analytics/overview'),
      api.get<any>('/admin/analytics/questions')
    ])
    overview.value = o
    perQuestion.value = q.perQuestion
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <AppHero title="Analytics" subtitle="Results statistics & per-question analytics" icon="chart" />
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading data...</p>

    <template v-if="overview">
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); margin-bottom: 14px">
        <div class="card stat"><div class="value">{{ overview.stats.students }}</div><div class="label">SISWA</div></div>
        <div class="card stat"><div class="value">{{ overview.stats.attempts }}</div><div class="label">ATTEMPTS</div></div>
        <div class="card stat"><div class="value">{{ overview.stats.avgScore }}</div><div class="label">AVERAGE</div></div>
        <div class="card stat"><div class="value">{{ overview.stats.quizzes }}</div><div class="label">KUIS</div></div>
      </div>

      <h3 style="margin: 16px 0 10px; font-size: 1rem">Per Quizzes</h3>
      <AppTable :columns="quizColumns" :rows="overview.perQuiz" />

      <h3 style="margin: 24px 0 10px; font-size: 1rem">Analytics Per Question</h3>
      <AppTable :columns="qColumns" :rows="perQuestion">
        <template #accuracy="{ value }">
          <span class="chip" :class="accClass(value)">{{ value }}%</span>
        </template>
      </AppTable>
    </template>
  </div>
</template>
