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
  attemptNumber: number
  isRetake: boolean
  counted: boolean
}

interface ResultQuestion {
  id: number
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  points: number
  correctAnswer: 'A' | 'B' | 'C' | 'D'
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
const totalTime = ref(0)

const resultIcon = computed(() => (percent.value >= 80 ? 'trophy' : percent.value >= 60 ? 'award' : 'target'))
const percentColor = computed(() => percent.value >= 80 ? 'var(--success)' : percent.value >= 60 ? 'var(--warning)' : 'var(--danger)')
const timeLabel = computed(() => {
  const m = Math.floor(totalTime.value / 60)
  const s = totalTime.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

function options(q: ResultQuestion) {
  return [
    { key: 'A', text: q.optionA },
    { key: 'B', text: q.optionB },
    { key: 'C', text: q.optionC },
    { key: 'D', text: q.optionD }
  ]
}

function answerOf(qId: number) {
  return result.value?.answers.find((a) => a.questionId === qId)
}

function optionClass(q: ResultQuestion, optKey: string, userAnswer: string | null) {
  const ans = answerOf(q.id)
  const correctKey = q.correctAnswer
  const isCorrect = optKey === correctKey
  if (userAnswer === optKey) {
    return isCorrect ? 'correct' : 'incorrect'
  }
  if (isCorrect) return 'correct-answer'
  return ''
}

onMounted(async () => {
  try {
    const res = await api.get<Result>(`/student/attempts/${attemptId}/result`)
    result.value = res
    const answers = res.answers
    answered.value = answers.length
    correct.value = answers.filter((a) => a.isCorrect).length
    percent.value = res.questions.length
      ? Math.round((correct.value / res.questions.length) * 100)
      : 0
    if (res.attempt.finishedAt && res.attempt.startedAt) {
      totalTime.value = Math.round((new Date(res.attempt.finishedAt).getTime() - new Date(res.attempt.startedAt).getTime()) / 1000)
    }
} catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  })

function optionText(q: ResultQuestion, key: string): string {
  const k = `option${key}` as keyof ResultQuestion
  return q[k] as string
}

function correctOptionKey(q: ResultQuestion): string | undefined {
  const ans = answerOf(q.id)
  if (!ans?.answer) return undefined
  for (const k of ['A', 'B', 'C', 'D']) {
    if (optionText(q, k) === optionText(q, ans.answer)) return k
  }
  return undefined
}

function showCorrectHint(q: ResultQuestion): boolean {
  const ans = answerOf(q.id)
  return !!(ans && !ans.isCorrect)
}

function correctAnswerText(q: ResultQuestion): string {
  const correctKey = q.correctAnswer
  if (!correctKey) return ''
  return `${correctKey}. ${optionText(q, correctKey)}`
}

function goHome() {
  router.push('/home')
}

function retryQuiz() {
  router.push(`/quiz/${result.value?.quiz.id}`)
}

function nextMaterial() {
  if (!result.value) return
  const subjectId = result.value.quiz.subjectId
  router.push(`/subject/${subjectId}`)
}
</script>

<template>
  <div class="container result-page" style="max-width: 760px">
    <div v-if="loading" class="muted" style="text-align: center; padding: 40px">Loading hasil...</div>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="result">
      <div class="result-header">
        <div class="result-icon" :style="{ color: percentColor }">
          <AppIcon :name="resultIcon" :size="56" />
        </div>
        <h1>{{ result.quiz.title }}</h1>
        <p class="muted">
          Score <span :style="{ color: percentColor, 'font-weight': 700 }">{{ percent }}%</span>
          · {{ correct }}/{{ result.questions.length }} benar
          · {{ timeLabel }}
        </p>
        <div class="attempt-badge" v-if="result.attempt.attemptNumber > 1">
          <AppIcon name="rotate-ccw" :size="14" />
          <span>Percobaan ke-{{ result.attempt.attemptNumber }}</span>
          <span class="retake-notice" v-if="!result.attempt.counted">Poin tidak dihitung untuk ranking</span>
        </div>
      </div>

      <div class="score-cards">
        <div class="card stat">
          <div class="value" :style="{ color: percentColor }">{{ result.attempt.score }}</div>
          <div class="label">SCORE</div>
        </div>
        <div class="card stat">
          <div class="value">{{ result.attempt.points }}</div>
          <div class="label">POINTS</div>
        </div>
        <div class="card stat">
          <div class="value">{{ percent }}%</div>
          <div class="label">PERCENT</div>
        </div>
        <div class="card stat">
          <div class="value">{{ timeLabel }}</div>
          <div class="label">WAKTU</div>
        </div>
      </div>

      <h2 class="section-title">Answer Details</h2>
      <div class="questions-list" v-for="q in result.questions" :key="q.id">
        <div class="card question-card">
          <div class="question-header">
            <span class="q-number">{{ result.questions.indexOf(q) + 1 }}.</span>
            <span class="q-points">{{ q.points }} pts</span>
            <span class="status-badge" :class="answerOf(q.id)?.isCorrect ? 'correct' : 'incorrect'">
              <AppIcon :name="answerOf(q.id)?.isCorrect ? 'check-circle' : 'x-circle'" :size="14" />
              {{ answerOf(q.id)?.isCorrect ? 'Benar' : 'Salah' }}
            </span>
          </div>
          <div class="question-text">{{ q.question }}</div>

          <div class="options-list">
            <div v-for="opt in options(q)" :key="opt.key" class="option-row" :class="optionClass(q, opt.key, answerOf(q.id)?.answer)">
              <span class="opt-label">{{ opt.key }}</span>
              <span class="opt-text">{{ optionText(q, opt.key) }}</span>
              <span v-if="optionClass(q, opt.key, answerOf(q.id)?.answer)" class="opt-indicator">
                <AppIcon :name="optionClass(q, opt.key, answerOf(q.id)?.answer) === 'correct' ? 'check-circle' : 'x-circle'" :size="16" />
              </span>
            </div>
          </div>

          <div v-if="showCorrectHint(q)" class="correct-answer-hint">
            <AppIcon name="info" :size="14" />
            Jawaban benar: <b>{{ correctAnswerText(q) }}</b>
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 12px; margin-top: 24px">
        <AppButton variant="primary" block @click="goHome">
          <AppIcon name="home" :size="16" /> Back to Home
        </AppButton>
        <AppButton variant="outline" block @click="retryQuiz">
          <AppIcon name="refresh-cw" :size="16" /> Coba Lagi
        </AppButton>
        <AppButton variant="secondary" block @click="nextMaterial">
          <AppIcon name="book-open" :size="16" /> Materi Selanjutnya
        </AppButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.result-page { max-width: 760px; }

.result-header {
  text-align: center;
  padding: 20px 20px 16px;
}
.result-icon { margin-bottom: 8px; }
.result-icon svg { width: 56px; height: 56px; }
.result-header h1 { font-size: 1.4rem; font-weight: 800; margin: 0 0 6px; }
.result-header p { margin: 0; font-size: 0.9rem; }

.attempt-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--warning);
}
.attempt-badge .retake-notice {
  margin-left: 8px;
  font-size: 0.7rem;
  font-weight: 400;
  color: var(--danger);
  background: var(--selected-wrong);
  padding: 2px 8px;
  border-radius: 999px;
}

.score-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin: 16px 0;
}
.card.stat {
  padding: 14px 10px;
  text-align: center;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--card);
}
.card.stat .value { font-size: 1.4rem; font-weight: 800; line-height: 1; }
.card.stat .label { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px; }


.section-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 8px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.questions-list { margin-bottom: 16px; }

.question-card {
  padding: 20px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: linear-gradient(145deg, var(--card), var(--bg-deep));
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.question-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.q-number { font-weight: 800; font-size: 1.1rem; color: var(--primary); }
.q-points { font-size: 0.75rem; font-weight: 700; color: var(--muted); background: var(--input-bg); padding: 2px 8px; border-radius: 999px; }
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  margin-left: auto;
}
.status-badge.correct { background: var(--selected-correct); color: var(--success); }
.status-badge.incorrect { background: var(--selected-wrong); color: var(--danger); }

.question-text {
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.55;
  margin-bottom: 16px;
  color: var(--text);
}

.options-list { display: grid; gap: 10px; }

.option-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1.5px solid var(--border);
  background: linear-gradient(145deg, var(--input-bg), var(--card));
  transition: all 0.18s ease;
}
.option-row.correct {
  border-color: var(--success);
  background: linear-gradient(145deg, var(--selected-correct), var(--card));
  box-shadow: 0 0 0 3px rgba(53, 208, 127, 0.15);
}
.option-row.incorrect {
  border-color: var(--danger);
  background: linear-gradient(145deg, var(--selected-wrong), var(--card));
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}
.option-row.correct-answer {
  border-color: var(--success);
  background: linear-gradient(145deg, var(--selected-correct), var(--card));
}

.opt-label {
  flex-shrink: 0;
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--hover);
  font-weight: 800;
  font-size: 0.85rem;
  color: var(--muted);
}
.option-row.correct .opt-label,
.option-row.correct-answer .opt-label {
  background: var(--success);
  color: #fff;
}

.opt-text {
  flex: 1;
  line-height: 1.5;
  font-size: 1rem;
  font-weight: 500;
}

.opt-indicator {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
}
.option-row.correct .opt-indicator { background: var(--success); }
.option-row.incorrect .opt-indicator { background: var(--danger); }
.option-row.correct-answer .opt-indicator { background: var(--success); }

.correct-answer-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  font-size: 0.85rem;
  color: var(--muted);
}
.correct-answer-hint b { color: var(--success); font-weight: 700; }
</style>