<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'

const stats = ref({ students: 0, subjects: 0, quizzes: 0, attempts: 0 })
const error = ref('')

onMounted(async () => {
  try {
    const [s, sub, q, r] = await Promise.all([
      api.get<any>('/admin/students'),
      api.get<any>('/admin/subjects'),
      api.get<any>('/admin/quizzes'),
      api.get<any>('/admin/results')
    ])
    stats.value = {
      students: s.students.length,
      subjects: sub.subjects.length,
      quizzes: q.quizzes.length,
      attempts: r.attempts.length
    }
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <div>
    <AppHero
      title="Dashboard"
      subtitle="Ringkasan statistik aplikasi deQuis"
      icon="chart"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr))">
      <div class="card stat"><div class="value">{{ stats.students }}</div><div class="label">Students</div></div>
      <div class="card stat"><div class="value">{{ stats.subjects }}</div><div class="label">Subjects</div></div>
      <div class="card stat"><div class="value">{{ stats.quizzes }}</div><div class="label">Quizzes</div></div>
      <div class="card stat"><div class="value">{{ stats.attempts }}</div><div class="label">Attempt</div></div>
    </div>
  </div>
</template>
