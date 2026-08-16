<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'

const subjects = ref<any[]>([])
const error = ref('')

onMounted(async () => {
  try {
    const data = await api.get<any>('/admin/subjects')
    subjects.value = data.subjects
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <div>
    <AppHero
      title="Subjects"
      :subtitle="`Multi-subject quizzes (${subjects.length})`"
      icon="book"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))">
      <div v-for="s in subjects" :key="s.id" class="card">
        <div style="font-weight: 700">{{ s.name }}</div>
        <div class="muted">{{ s.code }}</div>
      </div>
      <div v-if="!subjects.length" class="card muted">Not yet ada mata pelajaran</div>
    </div>
  </div>
</template>
