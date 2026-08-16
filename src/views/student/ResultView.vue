<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../services/api'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'

interface Attempt {
  id: number
  startedAt: string
  finishedAt: string | null
  score: number
  points: number
  status: string
}

interface ResultQuestion {
  id: number
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  points: number
}

interface ResultAnswer {
  id: number
  questionId: number
  answer: string | null
  isCorrect: boolean
  points: number
}

interface Result {
  attempt: Attempt
  quiz: { id: number; title: string; subjectId: number }
  answers: ResultAnswer[]
  questions: ResultQuestion[]
}

const route = useRoute()
const router = useRouter()
const attemptId = Number(route.params.attemptId)
const result = ref<Result | null>(null)
const loading = ref(true)
const error = ref('')

const answered = ref(0)
const correct = ref(0)
const percent = ref(0)

const resultIcon = computed(() => (percent.value >= 80 ? 'trophy' : percent.value >= 60 ? 'award' : 'target'))

function answerOf(qId: number) {
  return result.value?.answers.find((a) => a.questionId === qId)
}

onMounted(async () => {
  try {
    result.value = await api.get<Result>(`/student/attempts/${attemptId}/result`)
    const answers = result.value.answers
    answered.value = answers.length
    correct.value = answers.filter((a) => a.isCorrect).length
    percent.value = result.value.questions.length
      ? Math.round((correct.value / result.value.questions.length) * 100)
      : 0
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="container" style="max-width: 720px">
    <p v-if="loading" class="muted" style="text-align: center; padding: 40px">Loading hasil...</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="result">
      <div style="text-align: center; margin: 20px 0 26px">
        <div style="color: var(--warning); display: grid; place-items: center; margin-bottom: 8px">
          <AppIcon :name="resultIcon" :size="56" />
        </div>
        <h1 style="margin-top: 6px">{{ result.quiz.title }}</h1>
        <p class="muted">Score {{ percent }} · Correct {{ correct }}/{{ answered }}</p>
      </div>

      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(110px, 1fr))">
        <div class="card stat"><div class="value">{{ result.attempt.score }}</div><div class="label">SCORE</div></div>
        <div class="card stat"><div class="value">{{ result.attempt.points }}</div><div class="label">POINTS</div></div>
        <div class="card stat"><div class="value">{{ result.attempt.status }}</div><div class="label">STATUS</div></div>
      </div>

      <h2 style="margin: 26px 0 12px; font-size: 1.05rem">Answer Detailss</h2>
      <div class="card" v-for="q in result.questions" :key="q.id" style="margin-bottom: 10px">
        <div style="font-weight: 600; margin-bottom: 8px">
          {{ q.question }}
          <span v-if="answerOf(q.id)" class="chip" :class="answerOf(q.id)!.isCorrect ? 'completed' : 'expired'" style="margin-left: 8px">
            {{ answerOf(q.id)!.isCorrect ? '+ ' + q.points + ' pts' : 'wrong' }}
          </span>
        </div>
        <div class="muted" style="font-size: 0.85rem">
          Your answer: <b>{{ answerOf(q.id)?.answer ?? '—' }}</b>
        </div>
      </div>

      <div style="display: flex; gap: 12px; margin-top: 24px">
        <AppButton variant="primary" block @click="router.push('/home')">
          Back to Home
        </AppButton>
      </div>
    </template>
  </div>
</template>
