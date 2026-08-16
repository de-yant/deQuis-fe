<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../services/api'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import { cleanQuizTitle } from '../../utils/quiz'

interface Question {
  id: number
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  points: number
  orderNumber: number
}

interface Quiz {
  id: number
  title: string
  duration: number
  points: number
}

interface Attempt {
  id: number
  startedAt: string
  status: string
}

const route = useRoute()
const router = useRouter()
const quizId = Number(route.params.id)

const quiz = ref<Quiz | null>(null)
const questions = ref<Question[]>([])
const attempt = ref<Attempt | null>(null)
const answers = ref<Record<number, string>>({})
const current = ref(0)
const loading = ref(true)
const submitting = ref(false)
const error = ref('')
const secondsLeft = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const totalSeconds = computed(() => (quiz.value ? quiz.value.duration * 60 : 0))
const timeLabel = computed(() => {
  const s = Math.max(0, secondsLeft.value)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
})
const isDanger = computed(() => secondsLeft.value < 60)
const answeredCount = computed(() => Object.keys(answers.value).length)

function options(q: Question) {
  return [
    { key: 'A', text: q.optionA },
    { key: 'B', text: q.optionB },
    { key: 'C', text: q.optionC },
    { key: 'D', text: q.optionD }
  ]
}

function select(q: Question, key: string) {
  answers.value[q.id] = key
  api.post(`/student/attempts/${attempt.value?.id}/answer`, { questionId: q.id, answer: key }).catch(() => {})
}

function next() {
  if (current.value < questions.value.length - 1) current.value++
}

function prev() {
  if (current.value > 0) current.value--
}

async function submit() {
  if (!attempt.value || submitting.value) return
  submitting.value = true
  try {
    await api.post(`/student/attempts/${attempt.value.id}/submit`, {})
    stopTimer()
    router.push(`/result/${attempt.value.id}`)
  } catch (e) {
    error.value = (e as Error).message
    submitting.value = false
  }
}

function startCountdown(startedAt: string) {
  const start = new Date(startedAt).getTime()
  const deadline = start + totalSeconds.value * 1000
  const tick = () => {
    secondsLeft.value = Math.round((deadline - Date.now()) / 1000)
    if (secondsLeft.value <= 0) {
      stopTimer()
      // Check if any answers were submitted
      const hasAnswers = Object.keys(answers.value).length > 0
      if (hasAnswers) {
        submit()
      } else {
        // Time's up but no answers given - show notification, stay on current question
        error.value = 'Waktu habis! Anda belum menjawab soal apapun. Silakan jawab atau kembali ke Home.'
      }
    }
  }
  tick()
  timer = setInterval(tick, 1000)
}

function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const detail = await api.get<{ quiz: Quiz; questions: Question[] }>(`/student/quizzes/${quizId}`)
    quiz.value = detail.quiz
    questions.value = detail.questions
    const start = await api.post<{ attempt: Attempt }>(`/student/quizzes/${quizId}/start`, {})
    attempt.value = start.attempt
    startCountdown(start.attempt.startedAt)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(stopTimer)
</script>

<template>
  <div class="container" style="max-width: 760px">
    <div v-if="loading" class="muted" style="text-align: center; padding: 40px">Loading quiz...</div>

    <div v-else-if="error" style="text-align: center; padding: 40px">
      <p class="error">{{ error }}</p>
      <AppButton style="margin-top: 14px" @click="router.push('/home')">Back to Home</AppButton>
    </div>

    <template v-else-if="quiz">
      <div class="quiz-header">
        <div>
          <h1 style="font-size: 1.25rem">{{ quiz.title }}</h1>          <div class="muted" style="font-size: 0.82rem">
            Question {{ current + 1 }}/{{ questions.length }} · Answered {{ answeredCount }}/{{ questions.length }}
          </div>
        </div>
        <div class="timer" :class="{ danger: isDanger }">
          <span style="display: inline-flex; vertical-align: middle"><AppIcon name="clock" :size="18" /></span> {{ timeLabel }}
        </div>
      </div>

      <div class="card" v-if="questions.length">
        <div style="font-size: 1.05rem; margin-bottom: 14px">
          <span class="chip available" style="margin-right: 8px">{{ current + 1 }}</span>
          {{ questions[current].question }}
        </div>
        <button
          v-for="opt in options(questions[current])"
          :key="opt.key"
          class="option-btn"
          :class="{ selected: answers[questions[current].id] === opt.key }"
          @click="select(questions[current], opt.key)"
        >
          <b>{{ opt.key }}.</b> {{ opt.text }}
        </button>
      </div>

      <div style="display: flex; justify-content: space-between; margin-top: 18px">
        <AppButton @click="prev" :disabled="current === 0">
          <AppIcon name="arrow-left" :size="16" /> Previous
        </AppButton>
        <div style="display: flex; gap: 10px">
          <AppButton v-if="current < questions.length - 1" variant="primary" @click="next">
            Next <AppIcon name="arrow-right" :size="16" />
          </AppButton>
          <AppButton v-else variant="primary" :loading="submitting" @click="submit">
            SUBMIT
          </AppButton>
        </div>
      </div>
      <p v-if="error" class="error">{{ error }}</p>
    </template>
  </div>
</template>
