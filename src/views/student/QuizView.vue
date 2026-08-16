<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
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
const doubtful = ref<Record<number, boolean>>({})
const visited = ref<Record<number, boolean>>({})
const current = ref(0)
const loading = ref(true)
const submitting = ref(false)
const starting = ref(false)
const started = ref(false)
const agreed = ref(false)
const error = ref('')
const secondsLeft = ref(0)
const leaving = ref(false)
const leaveSeconds = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let leaveTimer: ReturnType<typeof setInterval> | null = null
let leaveDeadline = 0
let finished = false
let blurTimer: ReturnType<typeof setTimeout> | null = null

const LEAVING_GRACE_SECONDS = 4

// TEMPORARY: auto-submit & redirect are disabled while working on the UI.
// Re-enable by uncommenting the submit() calls below.
const AUTO_SUBMIT_ENABLED = false

const totalSeconds = computed(() => (quiz.value ? quiz.value.duration * 60 : 0))
const timeLabel = computed(() => {
  const s = Math.max(0, secondsLeft.value)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
})
const isDanger = computed(() => secondsLeft.value < 60)
const answeredCount = computed(() => Object.keys(answers.value).length)
const progress = computed(() => (questions.value.length ? Math.round((answeredCount.value / questions.value.length) * 100) : 0))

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

function goTo(i: number) {
  if (suppressNavClick) {
    console.log('[goTo] suppressed', i)
    suppressNavClick = false
    return
  }
  if (i < 0 || i >= questions.value.length) return
  console.log('[goTo] navigating to', i)
  current.value = i
  const q = questions.value[i]
  if (q) visited.value[q.id] = true
}

function next() {
  goTo(current.value + 1)
}

function prev() {
  goTo(current.value - 1)
}

function toggleDoubt(q: Question) {
  doubtful.value[q.id] = !doubtful.value[q.id]
}

const navRef = ref<HTMLElement | null>(null)
let navDrag = { active: false, startX: 0, scrollLeft: 0, moved: 0 }
let suppressNavClick = false

function onNavPointerDown(e: PointerEvent) {
  const el = navRef.value
  if (!el) return
  console.log('[nav] pointerdown')
  suppressNavClick = false
  navDrag = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft, moved: 0 }
  el.setPointerCapture?.(e.pointerId)
}

function onNavPointerMove(e: PointerEvent) {
  const el = navRef.value
  if (!navDrag.active || !el) return
  const dx = e.clientX - navDrag.startX
  navDrag.moved += Math.abs(dx)
  el.scrollLeft = navDrag.scrollLeft - dx
  if (navDrag.moved > 4) {
    el.classList.add('nav-dragging')
    suppressNavClick = true
    console.log('[nav] drag detected, suppress=true')
  }
}

function onNavPointerUp(e: PointerEvent) {
  const el = navRef.value
  if (!navDrag.active || !el) return
  console.log('[nav] pointerup, moved:', navDrag.moved)
  navDrag.active = false
  el.releasePointerCapture?.(e.pointerId)
  el.classList.remove('nav-dragging')
  // suppression only applies to the immediate ghost click after drag
  setTimeout(() => { suppressNavClick = false }, 150)
}

function onNavWheel(e: WheelEvent) {
  const el = navRef.value
  if (!el) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    el.scrollLeft += e.deltaY
  } else {
    el.scrollLeft += e.deltaX
  }
}

async function submit() {
  if (!attempt.value || submitting.value || finished) return
  submitting.value = true
  finished = true
  try {
    stopTimer()
    stopLeaveWarning()
    await api.post(`/student/attempts/${attempt.value.id}/submit`, {})
    leaveFullscreen()
    router.push(`/result/${attempt.value.id}`)
  } catch (e) {
    finished = false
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
      // Time's up — submit so the attempt never stays stuck in STARTED
      // TEMPORARY: disabled while working on the UI.
      // if (AUTO_SUBMIT_ENABLED) submit()
    }
  }
  tick()
  if (secondsLeft.value > 0) timer = setInterval(tick, 1000)
}

function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}

function updateLeaveSeconds() {
  const left = Math.max(0, Math.round((leaveDeadline - Date.now()) / 1000))
  leaveSeconds.value = left
  if (left <= 0) {
    stopLeaveWarning()
    // TEMPORARY: disabled while working on the UI.
    // if (AUTO_SUBMIT_ENABLED) submit()
  }
}

function startLeaveWarning() {
  if (!started.value || finished || submitting.value || leaving.value) return
  leaving.value = true
  leaveDeadline = Date.now() + LEAVING_GRACE_SECONDS * 1000
  updateLeaveSeconds()
  leaveTimer = setInterval(updateLeaveSeconds, 500)
}

function stopLeaveWarning() {
  if (leaveTimer) clearInterval(leaveTimer)
  leaveTimer = null
  leaving.value = false
}

async function enterFullscreen() {
  try {
    const el = document.documentElement as HTMLElement & {
      requestFullscreen?: () => Promise<void>
      webkitRequestFullscreen?: () => Promise<void>
    }
    const fn = el.requestFullscreen || el.webkitRequestFullscreen
    if (fn) await fn.call(el)
  } catch {
    // Fullscreen denied or unsupported (e.g. iOS) - quiz still runs with tab tracking
  }
}

function leaveFullscreen() {
  const d = document as Document & {
    webkitExitFullscreen?: () => Promise<void>
    webkitFullscreenElement?: Element | null
  }
  if (document.fullscreenElement || d.webkitFullscreenElement) {
    const fn = document.exitFullscreen || d.webkitExitFullscreen
    if (fn) fn.call(document)
  }
}

async function startQuiz() {
  if (starting.value || submitting.value) return
  starting.value = true
  error.value = ''
  try {
    await enterFullscreen()
    const start = await api.post<{ attempt: Attempt }>(`/student/quizzes/${quizId}/start`, {})
    attempt.value = start.attempt
    started.value = true
    if (questions.value[0]) visited.value[questions.value[0].id] = true
    startCountdown(start.attempt.startedAt)
  } catch (e) {
    leaveFullscreen()
    error.value = (e as Error).message
  } finally {
    starting.value = false
  }
}

function onVisibilityChange() {
  if (!started.value || finished) return
  if (document.hidden) {
    startLeaveWarning()
  } else {
    // Returned to the tab — if the grace period already elapsed, submit now
    if (leaveDeadline && Date.now() >= leaveDeadline) {
      stopLeaveWarning()
      submit()
    } else {
      stopLeaveWarning()
    }
  }
}

function onWindowBlur() {
  if (!started.value || finished || submitting.value) return
  if (blurTimer) clearTimeout(blurTimer)
  // Give focus a moment to settle so intra-page focus shifts don't count as leaving
  blurTimer = setTimeout(() => {
    if (!document.hasFocus() && started.value && !finished) startLeaveWarning()
  }, 150)
}

function onWindowFocus() {
  if (blurTimer) clearTimeout(blurTimer)
  stopLeaveWarning()
}

function onFullscreenChange() {
  const d = document as Document & { webkitFullscreenElement?: Element | null }
  const inFs = Boolean(document.fullscreenElement || d.webkitFullscreenElement)
  // Quiz already started but user escaped fullscreen -> warn before submitting
  if (!inFs && started.value && !finished) startLeaveWarning()
  else stopLeaveWarning()
}

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const detail = await api.get<{ quiz: Quiz; questions: Question[] }>(`/student/quizzes/${quizId}`)
    quiz.value = detail.quiz
    questions.value = detail.questions
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('blur', onWindowBlur)
  window.addEventListener('focus', onWindowFocus)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  stopTimer()
  stopLeaveWarning()
  if (blurTimer) clearTimeout(blurTimer)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('blur', onWindowBlur)
  window.removeEventListener('focus', onWindowFocus)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<template>
  <div class="container quiz-page">
    <div v-if="loading" class="muted" style="text-align: center; padding: 40px">Loading quiz...</div>

    <div v-else-if="error" style="text-align: center; padding: 40px">
      <p class="error">{{ error }}</p>
      <AppButton style="margin-top: 14px" @click="router.push('/home')">Back to Home</AppButton>
    </div>

    <template v-else-if="quiz">
      <AppHero
        :title="cleanQuizTitle(quiz.title)"
        :subtitle="`${questions.length} questions · ${quiz.duration} min · ${quiz.points} pts`"
        icon="puzzle"
      >
        <template #right>
          <div v-if="started" class="timer" :class="{ danger: isDanger }">
            <span class="timer-icon"><AppIcon name="clock" :size="18" /></span> {{ timeLabel }}
          </div>
        </template>
      </AppHero>

      <div v-if="!started" class="card start-card">
        <div class="start-shield">
          <AppIcon name="shield" :size="30" />
        </div>
        <div class="start-title">Ready to start?</div>
        <p class="start-desc">
          This quiz is monitored. Make sure you can stay in fullscreen for the whole session.
        </p>

        <div class="start-rules">
            <div class="start-rule">
              <span class="rule-check"><AppIcon name="check" :size="14" /></span>
              Runs in fullscreen so you stay focused on the quiz
            </div>
            <div class="start-rule">
              <span class="rule-check"><AppIcon name="check" :size="14" /></span>
              Leaving the page or switching to another app submits your answers automatically
            </div>
            <div class="start-rule">
              <span class="rule-check"><AppIcon name="check" :size="14" /></span>
              Once started, the timer keeps running — no pausing
            </div>
            <div class="start-rule">
              <span class="rule-check"><AppIcon name="check" :size="14" /></span>
              Your answers are saved as you go; submit when done
            </div>
          </div>

          <label class="agree-box">
            <input v-model="agreed" type="checkbox" class="agree-input" />
            <span class="agree-check"><AppIcon name="check" :size="14" /></span>
            <span>I understand the rules and agree to start the quiz</span>
          </label>

          <AppButton variant="primary" size="lg" block :loading="starting" :disabled="!agreed" @click="startQuiz">
            <AppIcon name="play" :size="18" /> Start Quiz
          </AppButton>
      </div>

      <template v-else>
        <div
          ref="navRef"
          class="question-nav"
          @pointerdown="onNavPointerDown"
          @pointermove="onNavPointerMove"
          @pointerup="onNavPointerUp"
          @pointercancel="onNavPointerUp"
          @wheel="onNavWheel"
        >
          <button
            v-for="(q, i) in questions"
            :key="q.id"
            class="q-chip"
            :class="{
              current: i === current,
              doubt: i !== current && doubtful[q.id],
              answered: i !== current && !doubtful[q.id] && answers[q.id],
              skipped: i !== current && !doubtful[q.id] && !answers[q.id] && visited[q.id]
            }"
            @click="goTo(i)"
          >
            {{ i + 1 }}
          </button>
        </div>

        <div class="chip-legend">
          <span class="lg"><i class="dot d-answered"></i>Answered</span>
          <span class="lg"><i class="dot d-doubt"></i>Unsure</span>
          <span class="lg"><i class="dot d-skipped"></i>Skipped</span>
          <span class="lg"><i class="dot d-current"></i>Active</span>
          <span class="lg"><i class="dot d-unseen"></i>Unread</span>
        </div>

        <div class="progress-bar" style="margin: 0 0 16px">
          <div :style="{ width: progress + '%' }"></div>
        </div>

        <div class="quiz-card card" v-if="questions.length">
          <div class="quiz-card-head">
            <span class="q-no">{{ current + 1 }}</span>
            <div class="q-main">
              <div class="q-text">{{ questions[current].question }}</div>
              <div class="q-meta-row">
                <span class="q-meta muted">Question {{ current + 1 }}/{{ questions.length }} · {{ answeredCount }} answered</span>
                <button
                  class="doubt-btn"
                  :class="{ active: doubtful[questions[current].id] }"
                  @click="toggleDoubt(questions[current])"
                >
                  <AppIcon name="flag" :size="14" />
                  <span>{{ doubtful[questions[current].id] ? 'Unsure' : 'Flag' }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="q-options">
            <label
              v-for="opt in options(questions[current])"
              :key="opt.key"
              class="q-option"
              :class="{ selected: answers[questions[current].id] === opt.key }"
            >
              <input
                type="radio"
                :name="'q-' + questions[current].id"
                :value="opt.key"
                :checked="answers[questions[current].id] === opt.key"
                @change="select(questions[current], opt.key)"
              />
              <span class="opt-key">{{ opt.key }}</span>
              <span class="opt-text">{{ opt.text }}</span>
              <span class="opt-check"><AppIcon name="check" :size="14" /></span>
            </label>
          </div>

          <div class="quiz-actions">
            <AppButton @click="prev" :disabled="current === 0">
              <AppIcon name="arrow-left" :size="16" /> Previous
            </AppButton>
            <AppButton v-if="current < questions.length - 1" variant="primary" @click="next">
              Next <AppIcon name="arrow-right" :size="16" />
            </AppButton>
            <AppButton v-else variant="primary" :loading="submitting" @click="submit">
              Submit
            </AppButton>
          </div>
        </div>
        <p v-if="error" class="error">{{ error }}</p>
      </template>
    </template>

    <!-- TEMPORARY: leave-warning modal disabled while working on the UI.
    <div v-if="started && leaving" class="leave-overlay">
      <div class="leave-card">
        <div class="leave-shield">
          <AppIcon name="alert" :size="26" />
        </div>
        <div class="leave-title">You left the quiz!</div>
        <p class="leave-desc">
          Return to the quiz within <b>{{ leaveSeconds }}s</b> or your answers will be submitted automatically.
        </p>
      </div>
    </div>
    -->
  </div>
</template>

<style scoped>
.quiz-page { max-width: 760px; }

.start-card {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 26px 22px;
  border-radius: 18px;
  text-align: center;
}

.start-shield {
  width: 62px;
  height: 62px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--warning), #f5a623);
  color: #fff;
  box-shadow: 0 12px 28px rgba(245, 166, 35, 0.35);
}

.start-title {
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.2px;
}

.start-desc {
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.5;
}

.start-rules {
  display: grid;
  gap: 10px;
  margin: 4px 0 6px;
  width: 100%;
  text-align: left;
}

.start-rule {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--text);
}

.rule-check {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--chip-available);
  color: var(--success);
}

.agree-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  background: var(--input-bg);
  cursor: pointer;
  user-select: none;
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--text);
  transition: border-color 0.12s ease, background 0.12s ease;
  text-align: left;
}
.agree-box:hover { border-color: var(--primary); }

.agree-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.agree-check {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 1px;
  border-radius: 6px;
  border: 1.5px solid var(--border);
  background: var(--card);
  color: transparent;
  transition: all 0.12s ease;
}
.agree-input:checked + .agree-check {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  border-color: transparent;
  color: #fff;
}

.timer {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 14px;
  font-weight: 800;
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  color: var(--text);
}
.timer.danger {
  color: var(--danger);
  border-color: var(--danger);
  background: var(--selected-wrong);
  animation: timer-blink 1s ease-in-out infinite;
}

@keyframes timer-blink {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
  50% { opacity: 0.55; box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.25); }
}

.timer-icon {
  display: inline-flex;
  vertical-align: middle;
}

.question-nav {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 6px;
  margin-bottom: 16px;
  scrollbar-width: none;
  cursor: grab;
  touch-action: pan-x;
  -webkit-user-select: none;
  user-select: none;
}
.question-nav::-webkit-scrollbar { display: none; }
.question-nav.nav-dragging {
  cursor: grabbing;
  scroll-behavior: auto;
}

.doubt-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--input-bg);
  color: var(--muted);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s ease;
}
.doubt-btn:hover { border-color: var(--warning); color: var(--warning); }
.doubt-btn.active {
  border-color: var(--warning);
  color: var(--warning);
  background: var(--chip-inprogress);
}

.q-chip {
  min-width: 38px;
  height: 38px;
  padding: 0 8px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--muted);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.12s ease;
}
.q-chip.answered { border-color: var(--success); color: var(--success); background: var(--selected-correct); }
.q-chip.doubt { border-color: var(--warning); color: var(--warning); background: var(--chip-inprogress); }
.q-chip.skipped { border-color: var(--danger); color: var(--danger); background: var(--selected-wrong); }
.q-chip.current { border-color: var(--primary); color: var(--primary); background: var(--selected); }

@media (max-width: 640px) {
  .q-chip {
    min-width: 30px;
    height: 30px;
    padding: 0 6px;
    border-radius: 8px;
    font-size: 0.78rem;
  }
  .question-nav { gap: 6px; }
}

.chip-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: -8px 0 16px;
  font-size: 0.78rem;
  color: var(--muted);
}
.chip-legend .lg {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.chip-legend .dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  display: inline-block;
}
.d-answered { background: var(--success); }
.d-doubt { background: var(--warning); }
.d-skipped { background: var(--danger); }
.d-current { background: var(--primary); }
.d-unseen { background: var(--card); border: 1px solid var(--border); }

.quiz-card {
  padding: 24px;
  background: linear-gradient(145deg, var(--card), var(--bg-deep));
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.08),
    0 8px 24px rgba(0, 0, 0, 0.06);
}

.quiz-card-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.q-no {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
  font-weight: 800;
  font-size: 1.1rem;
  box-shadow:
    0 4px 12px rgba(108, 140, 255, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  margin-bottom: 4px;
}

.q-main { width: 100%; text-align: center; }

.q-text {
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.6;
  color: var(--text);
  letter-spacing: -0.01em;
}

.q-meta-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.q-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--muted);
  height: 32px;
}

.doubt-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 0 12px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--input-bg);
  color: var(--muted);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s ease;
}
.doubt-btn:hover { border-color: var(--warning); color: var(--warning); }
.doubt-btn.active {
  border-color: var(--warning);
  color: var(--warning);
  background: var(--chip-inprogress);
}

.q-options {
  display: grid;
  gap: 12px;
  margin-top: 24px;
}

.q-option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1.5px solid var(--border);
  background: linear-gradient(145deg, var(--input-bg), var(--card));
  color: var(--text);
  cursor: pointer;
  transition: all 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
  user-select: none;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}
.q-option::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  opacity: 0;
  transition: opacity 0.18s ease;
  pointer-events: none;
}
.q-option:hover {
  border-color: var(--primary);
  transform: translateY(-1px);
  box-shadow:
    0 4px 12px rgba(108, 140, 255, 0.12),
    0 2px 4px rgba(0, 0, 0, 0.04);
}
.q-option:hover::before { opacity: 0.03; }
.q-option.selected {
  border-color: var(--primary);
  background: linear-gradient(145deg, var(--selected), var(--card));
  box-shadow:
    0 0 0 3px rgba(108, 140, 255, 0.18),
    0 4px 16px rgba(108, 140, 255, 0.1);
}
.q-option.selected::before { opacity: 0.05; }
.q-option input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.opt-key {
  flex-shrink: 0;
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: var(--hover);
  font-weight: 800;
  font-size: 0.9rem;
  color: var(--muted);
  transition: all 0.15s ease;
}
.q-option.selected .opt-key {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
  box-shadow: 0 2px 6px rgba(108, 140, 255, 0.3);
}

.opt-text {
  flex: 1;
  line-height: 1.55;
  font-size: 1rem;
  font-weight: 500;
  color: var(--text);
}

.opt-check {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2.5px solid var(--border);
  color: transparent;
  background: var(--input-bg);
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.q-option:hover .opt-check { border-color: var(--primary); }
.q-option.selected .opt-check {
  background: var(--success);
  border-color: var(--success);
  color: #fff;
  transform: scale(1.08);
  box-shadow: 0 2px 6px rgba(53, 208, 127, 0.3);
}

.quiz-actions {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 22px;
}

.leave-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(2px);
}

.leave-card {
  display: grid;
  justify-items: center;
  gap: 10px;
  width: min(360px, 90%);
  padding: 26px 22px;
  border-radius: 18px;
  background: var(--card);
  text-align: center;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}

.leave-shield {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #fff;
  box-shadow: 0 10px 24px rgba(220, 38, 38, 0.4);
}

.leave-title {
  font-weight: 800;
  font-size: 1.1rem;
}

.leave-desc {
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>
