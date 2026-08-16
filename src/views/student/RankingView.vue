<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { api } from '../../services/api'
import { useStudentStore } from '../../stores/student'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'
import AppPagination from '../../components/AppPagination.vue'
import ViewToggle from '../../components/ViewToggle.vue'

interface RankEntry {
  rank: number
  studentId: number
  nisn: string | null
  name: string | null
  nickname: string | null
  className: string | null
  totalPoints: number
}

const store = useStudentStore()
const ranking = ref<RankEntry[]>([])
const mode = ref<'general' | 'class'>('general')
const view = ref<'list' | 'grid'>('list')
const pageSize = ref(10)
const page = ref(1)
const loading = ref(false)
const error = ref('')

const currentSubject = computed(() =>
  store.subjects.find((x) => x.id === store.currentSubjectId) || store.currentSubject
)
const subjectName = computed(() => currentSubject.value?.name || 'Subject')
const subjectCode = computed(() => currentSubject.value?.code || '—')

const displayName = (r: RankEntry) => r.nickname || r.name || '—'
const isMe = (id: number) => id === store.student?.id
const myRank = computed(() => ranking.value.find((r) => isMe(r.studentId)))
const isBottom = (rank: number) =>
  ranking.value.length > 6 && Number(rank) > ranking.value.length - 3

const rankClass = (rank: number) =>
  rank === 1 ? 'rank-gold' : rank === 2 ? 'rank-silver' : rank === 3 ? 'rank-bronze' : isBottom(rank) ? 'rank-danger' : ''

const rowClass = (row: Record<string, any>) => [
  'rank-card-row',
  rankClass(Number(row.rank)),
  isMe(row.studentId) ? 'rank-me' : ''
].join(' ')

const columns: AppColumn[] = [
  { key: 'rank', label: '#', align: 'center', slot: 'rank' },
  { key: 'displayName', label: 'Name', slot: 'displayName' },
  { key: 'className', label: 'Class' },
  { key: 'totalPoints', label: 'Points', align: 'right', slot: 'totalPoints' }
]

const rows = computed(() =>
  ranking.value.map((r) => ({
    ...r,
    displayName: r.nickname || r.name || '—'
  }))
)

const visibleRows = computed(() => {
  if (pageSize.value <= 0) return rows.value
  const start = (page.value - 1) * pageSize.value
  return rows.value.slice(start, start + pageSize.value)
})

watch(pageSize, () => { page.value = 1 })
watch(mode, () => { page.value = 1 })

async function load() {
  loading.value = true
  error.value = ''
  try {
    const path =
      mode.value === 'class'
        ? `/ranking/class?classId=${store.student?.classId}&subjectId=${store.currentSubjectId || ''}`
        : `/ranking/general?subjectId=${store.currentSubjectId || ''}`
    const data = await api.get<{ ranking: RankEntry[] }>(path)
    ranking.value = data.ranking
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (store.subjects.length === 0) await store.loadSubjects()
  load()
})
</script>

<template>
  <div class="container">
    <AppHero
      title="Ranking"
      subtitle="Student score points (completed quizzes)"
      icon="trophy"
    />

    <div class="rank-controls">
      <div class="rank-modes">
        <AppButton size="sm" :variant="mode === 'general' ? 'primary' : 'ghost'" @click="mode = 'general'; load()">
          <AppIcon name="users" :size="16" />
          General
        </AppButton>
        <AppButton size="sm" :variant="mode === 'class' ? 'primary' : 'ghost'" @click="mode = 'class'; load()">
          <AppIcon name="school" :size="16" />
          Class
        </AppButton>
        <span class="subject-label" :title="subjectName">
          <AppIcon name="book" :size="16" />
          {{ subjectCode }}
        </span>
      </div>
      <div class="rank-tools">
        <select v-model.number="pageSize" class="page-size-select" aria-label="Rows per page">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
          <option :value="0">All</option>
        </select>
        <ViewToggle v-model="view" />
      </div>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading ranking...</p>

    <div v-if="myRank && !loading" class="my-rank-card">
      <AppIcon name="award" :size="22" style="color: var(--warning)" />
      <span>Your rank: <b>#{{ myRank.rank }}</b> · {{ myRank.totalPoints }} pts</span>
    </div>

    <AppTable :columns="columns" :rows="visibleRows" :show-toggle="false" :page-size="0" :row-class="rowClass" v-model:view="view">
      <template #rank="{ value }">
        <span
          class="rank-badge"
          :class="{
            'rank-gold': Number(value) === 1,
            'rank-silver': Number(value) === 2,
            'rank-bronze': Number(value) === 3,
            'rank-danger': isBottom(value)
          }"
        >
          <AppIcon
            v-if="Number(value) <= 3"
            name="trophy"
            :size="14"
          />
          {{ value }}
        </span>
      </template>
      <template #displayName="{ row }">
        <span>
          {{ row.displayName }}
          {{ isMe(row.studentId) ? ' (you)' : '' }}
        </span>
      </template>
      <template #totalPoints="{ value }">
        <span :class="value > 0 ? 'text-primary' : ''">{{ value }} pts</span>
      </template>
    </AppTable>

    <AppPagination :total="rows.length" :page-size="pageSize" v-model:page="page" />
  </div>
</template>

<style scoped>
.hero { margin-bottom: 14px; }
.rank-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}.rank-modes {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.rank-tools {
  display: flex;
  gap: 10px;
  align-items: center;
}
.rank-controls .app-btn { height: 40px; padding: 0 16px; font-size: 0.9rem; }
.rank-tools :deep(.view-toggle) { height: 40px; }
.rank-tools :deep(.view-toggle-btn) { height: 34px; }
.my-rank-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border: 1px solid var(--primary);
  border-radius: var(--radius);
  background: var(--selected);
  margin-bottom: 14px;
  font-weight: 600;
}
.rank-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 700;
  background: var(--input-bg);
  border: 1px solid var(--border);
}
.rank-gold {
  background: linear-gradient(135deg, #ffd700, #ffed4a);
  color: #7c5c00;
  border-color: #ffd700;
}
.rank-silver {
  background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
  color: #666;
  border-color: #c0c0c0;
}
.rank-bronze {
  background: linear-gradient(135deg, #cd7f32, #e8a848);
  color: #5c3a00;
  border-color: #cd7f32;
}
.rank-danger {
  background: linear-gradient(135deg, #ff6b6b, #ffa0a0);
  color: #8b0000;
  border-color: #ff6b6b;
}
.subject-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 16px;
  border: 1px dashed var(--border);
  border-radius: 10px;
  color: var(--muted);
  font-weight: 600;
  font-size: 0.9rem;
  background: var(--input-bg);
}
.page-size-select {
  width: 64px;
  height: 40px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--input-bg);
  color: var(--muted);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.text-primary { color: var(--primary); font-weight: 700; }

:deep(.table-grid .grid-card) {
  position: relative;
  overflow: hidden;
}
:deep(.table-grid .grid-card::before) {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
}
:deep(.table-grid .grid-card.rank-gold::before) { background: linear-gradient(90deg, #ffd700, #ffed4a); }
:deep(.table-grid .grid-card.rank-silver::before) { background: linear-gradient(90deg, #c0c0c0, #e8e8e8); }
:deep(.table-grid .grid-card.rank-bronze::before) { background: linear-gradient(90deg, #cd7f32, #e8a848); }
:deep(.table-grid .grid-card.rank-danger::before) { background: linear-gradient(90deg, #ff6b6b, #ffa0a0); }
:deep(.table-grid .grid-card.rank-me) {
  border-color: var(--primary);
  box-shadow: 0 6px 24px rgba(108, 140, 255, 0.22);
}
:deep(.table-grid .grid-card .grid-item:first-child .grid-value) {
  font-size: 1.1rem;
  font-weight: 800;
}
:deep(.table-grid .grid-card .rank-badge) {
  font-size: 0.85rem;
  padding: 5px 12px;
}
:deep(.table-grid .grid-card .grid-value .text-primary) {
  font-size: 1rem;
  color: var(--success);
}

@media (max-width: 640px) {
  .hero { margin-bottom: 8px; }
  .rank-controls { margin-bottom: 8px; }
  .my-rank-card { margin-bottom: 8px; }
  .rank-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }
  .rank-controls .app-btn { height: 32px; padding: 0 10px; font-size: 0.78rem; }
  .rank-modes { justify-content: space-between; gap: 6px; }
  .rank-modes .app-btn,
  .rank-modes .subject-label {
    flex: 1;
    min-width: 0;
    justify-content: center;
  }
  .rank-modes .subject-label { height: 32px; padding: 0 10px; font-size: 0.78rem; }
  .rank-tools { justify-content: space-between; width: 100%; gap: 6px; }
  .rank-tools .page-size-select {
    flex: 1;
    min-width: 0;
    width: auto;
    max-width: 80%;
    height: 32px;
    font-size: 0.78rem;
    padding: 0 6px;
  }
  .rank-tools :deep(.view-toggle) { height: 32px; padding: 2px; }
  .rank-tools :deep(.view-toggle-btn) { width: 28px; height: 26px; }
  .rank-tools :deep(.view-toggle-btn svg) { width: 14px; height: 14px; }
  .my-rank-card { padding: 10px 14px; font-size: 0.85rem; }
  .my-rank-card svg { width: 18px; height: 18px; }
}
</style>
