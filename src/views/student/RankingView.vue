<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { useStudentStore } from '../../stores/student'
import AppHero from '../../components/AppHero.vue'
import AppIcon from '../../components/AppIcon.vue'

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
const mode = ref<'class' | 'general'>('class')
const subjectId = ref<number | ''>('')
const loading = ref(false)
const error = ref('')

const displayName = (r: RankEntry) => r.nickname || r.name || '—'
const isMe = (id: number) => id === store.student?.id
const myRank = computed(() => ranking.value.find((r) => isMe(r.studentId)))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const path =
      mode.value === 'class'
        ? `/ranking/class?classId=${store.student?.classId}${subjectId.value ? `&subjectId=${subjectId.value}` : ''}`
        : `/ranking/general${subjectId.value ? `?subjectId=${subjectId.value}` : ''}`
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
      subtitle="Total points per student (COMPLETED attempts)"
      icon="trophy"
    />

    <div style="display: flex; gap: 10px; flex-wrap: wrap; margin: 16px 0">
      <button :class="mode === 'class' ? 'primary' : ''" @click="mode = 'class'; load()">Class</button>
      <button :class="mode === 'general' ? 'primary' : ''" @click="mode = 'general'; load()">General</button>
      <select v-model="subjectId" @change="load" style="max-width: 220px">
        <option value="">All subjects</option>
        <option v-for="s in store.subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading ranking...</p>

    <div v-if="myRank" class="card" style="margin-bottom: 14px; border-color: var(--primary); display: flex; align-items: center; gap: 10px">
      <span style="color: var(--warning)"><AppIcon name="award" :size="22" /></span>
      <span>Your rank: <b>#{{ myRank.rank }}</b> · {{ myRank.totalPoints }} pts</span>
    </div>

    <div class="card" style="padding: 0; overflow: hidden; overflow-x: auto">
      <table style="min-width: 560px">
        <thead>
          <tr><th>#</th><th>Name</th><th>Class</th><th style="text-align: right">Points</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in ranking" :key="r.studentId" :style="isMe(r.studentId) ? 'background:#1b2b5e' : ''">
            <td><b>{{ r.rank }}</b></td>
            <td>{{ displayName(r) }}{{ isMe(r.studentId) ? ' (you)' : '' }}</td>
            <td class="muted">{{ r.className }}</td>
            <td style="text-align: right"><b>{{ r.totalPoints }}</b></td>
          </tr>
          <tr v-if="!ranking.length"><td colspan="4" class="muted" style="text-align: center">Not yet ada data ranking</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
