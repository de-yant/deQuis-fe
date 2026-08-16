<script setup lang="ts">
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStudentStore, type RoadmapItem } from '../../stores/student'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon, { type IconName } from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppSection from '../../components/AppSection.vue'
import { cleanQuizTitle } from '../../utils/quiz'

interface Badge {
  id: number
  code: string
  name: string
  description: string
  icon: string
  earned: boolean
}
const store = useStudentStore()
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const error = ref('')
const badges = ref<Badge[]>([])
const streak = ref(0)
const totalPoints = ref(0)

const completedCount = computed(() => store.roadmap.filter((r) => r.status === 'COMPLETED').length)
const progress = computed(() =>
  store.roadmap.length ? Math.round((completedCount.value / store.roadmap.length) * 100) : 0
)

async function fetchTotalPoints() {
  try {
    const data = await api.get<{ ranking: { totalPoints: number }[] }>('/ranking/general?subjectId=')
    totalPoints.value = data.ranking.find(r => r.studentId === store.student?.id)?.totalPoints ?? 0
  } catch {
    totalPoints.value = 0
  }
}

const statusLabel: Record<RoadmapItem['status'], string> = {
  LOCKED: 'Locked',
  AVAILABLE: 'Available',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Done',
  EXPIRED: 'Expired'
}

const currentAvailableId = computed(() => {
  for (const r of store.roadmap) if (r.status === 'IN_PROGRESS') return r.id
  let last: number | null = null
  for (const r of store.roadmap) if (r.status === 'AVAILABLE') last = r.id
  return last
})

const earnedCount = computed(() => badges.value.filter((b) => b.earned).length)

function startQuiz(item: RoadmapItem) {
  if (item.status === 'LOCKED') return
  router.push(`/quiz/${item.id}`)
}

const stepIcons: IconName[] = [
  'star', 'book', 'target', 'flag', 'trophy', 'award', 'check', 'bolt', 'medal', 'gem',
  'diamond', 'sparkles', 'heart', 'shield', 'sword', 'lock', 'key', 'puzzle', 'globe', 'cpu',
  'code', 'database', 'wifi', 'cloud', 'smartphone', 'monitor', 'laptop', 'camera', 'music', 'gamepad',
  'bike', 'plane', 'ship', 'car', 'leaf', 'mountain', 'droplets', 'flame', 'snowflake', 'moon',
  'sun', 'compass', 'map', 'anchor', 'flask', 'atom', 'graduation', 'layers', 'package', 'lightbulb'
]
function stepIcon(idx: number): IconName {
  return stepIcons[idx] ?? 'award'
}

const tip = ref<{ left: number; y: number; item: RoadmapItem; idx: number; arrowLeft: number; placement: 'top' | 'bottom' } | null>(null)

const TOOLTIP_W = 230
const TOOLTIP_H = 170

function showTip(e: MouseEvent, item: RoadmapItem, idx: number) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const cx = r.left + r.width / 2
  const gap = 10
  let placement: 'top' | 'bottom' = 'top'
  let y = r.top - gap
  if (y - TOOLTIP_H < 8) {
    placement = 'bottom'
    y = r.bottom + gap
  }
  const left = Math.min(Math.max(cx, TOOLTIP_W / 2 + 8), window.innerWidth - TOOLTIP_W / 2 - 8)
  const arrowLeft = cx - left + TOOLTIP_W / 2
  tip.value = { left, y, item, idx, arrowLeft, placement }
}
function hideTip() {
  tip.value = null
}

const STEP_W = 110
const trackRef = ref<HTMLElement | null>(null)
const trackWidth = ref(0)

function measure() {
  if (trackRef.value) trackWidth.value = trackRef.value.clientWidth
}

const perRow = computed(() => Math.max(1, Math.floor((trackWidth.value || window.innerWidth - 60) / STEP_W)))

const rows = computed(() => {
  const list = store.roadmap
  const n = perRow.value
  const out: RoadmapItem[][] = []
  for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n))
  return out
})

const svgW = ref(0)
const svgH = ref(0)
const pathD = ref('')
const arrow = ref<{ x0: number; y0: number; x1: number; y1: number; n: number; path: string } | null>(null)
const radar = ref<{ x: number; y: number; n: number } | null>(null)

function drawPath() {
  const el = trackRef.value
  if (!el) return
  const container = el.getBoundingClientRect()
  svgW.value = container.width
  svgH.value = container.height
  const nodes = el.querySelectorAll('.roadmap-node')
  const pts: { x: number; y: number }[] = []
  nodes.forEach((n) => {
    const r = n.getBoundingClientRect()
    pts.push({ x: r.left - container.left + r.width / 2, y: r.top - container.top + r.height / 2 })
  })
  if (!pts.length) {
    pathD.value = ''
    return
  }
  const pad = 60
  const connector = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const dy = Math.abs(b.y - a.y)
    if (dy < 24) return ` L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
    const side = a.x > svgW.value / 2 ? 'right' : 'left'
    if (side === 'right') {
      return ` L ${(a.x + pad).toFixed(1)} ${a.y.toFixed(1)} L ${(a.x + pad).toFixed(1)} ${b.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
    }
    return ` L ${(a.x - pad).toFixed(1)} ${a.y.toFixed(1)} L ${(a.x - pad).toFixed(1)} ${b.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    d += connector(pts[i - 1], pts[i])
  }
  pathD.value = d

  const st = store.roadmap
  const inProgressIdx = st.findIndex((r) => r.status === 'IN_PROGRESS')
  let lastC = -1
  let nextA = -1
  for (let i = 0; i < st.length; i++) if (st[i].status === 'COMPLETED') lastC = i
  for (let i = lastC + 1; i < st.length; i++) if (st[i].status === 'AVAILABLE') { nextA = i; break }

  // Arrow: completed -> next available (only when no in-progress quiz)
  if (inProgressIdx < 0 && lastC >= 0 && nextA > lastC && pts[lastC] && pts[nextA]) {
    const p1 = pts[lastC]
    const p2 = pts[nextA]
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y)
    const n = len > 140 ? 4 : 2
    const path = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}` + connector(p1, p2)
    arrow.value = { x0: p1.x, y0: p1.y, x1: p2.x, y1: p2.y, n, path }
  } else {
    arrow.value = null
  }

  // Radar: on the current target (in-progress first, else the next available)
  const targetIdx = inProgressIdx >= 0 ? inProgressIdx : nextA
  if (targetIdx >= 0 && pts[targetIdx]) {
    radar.value = { x: pts[targetIdx].x, y: pts[targetIdx].y, n: 2 }
  } else {
    radar.value = null
  }
}

async function loadBadges() {
  try {
    const data = await api.get<{ streak: number; badges: Badge[] }>('/student/badges')
    streak.value = data.streak
    badges.value = data.badges
  } catch {
    badges.value = []
  }
}

onMounted(async () => {
  loading.value = true
  try {
    await store.loadRoadmap(store.currentSubjectId as number)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
  loadBadges()
  await fetchTotalPoints()
  measure()
  await nextTick()
  drawPath()
  window.addEventListener('resize', onResize)
})

onActivated(async () => {
  loading.value = true
  try {
    await store.loadRoadmap(store.currentSubjectId as number)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
  await nextTick()
  drawPath()
  await fetchTotalPoints()
})

onActivated(async () => {
  loading.value = true
  try {
    await store.loadRoadmap(store.currentSubjectId as number)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
  await nextTick()
  drawPath()
})

function onResize() {
  measure()
  drawPath()
}

onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <div class="container">
    <AppHero
      :title="`Hi, ${store.displayName}`"
      :subtitle="`${store.student?.className} · ${store.currentSubject?.name}`"
      icon="graduation"
    />

<div class="stats-row">
      <div class="card stat"><div class="value">{{ progress }}%</div><div class="label">PROGRESS</div></div>
      <div class="card stat"><div class="value">{{ completedCount }}/{{ store.roadmap.length }}</div><div class="label">QUIZZES</div></div>
      <div class="card stat"><div class="value">🔥 {{ streak }}</div><div class="label">STREAK</div></div>
      <div class="card stat"><div class="value">{{ totalPoints }}</div><div class="label">POINTS</div></div>
    </div>

    <AppSection v-if="earnedCount" title="My Badges" icon="award">
      <template #action>
        <span class="badge-count">
          <AppIcon name="award" :size="14" /> {{ earnedCount }} Awards
        </span>
      </template>
      <div class="badges-grid">
        <div
          v-for="b in badges.filter((x) => x.earned)"
          :key="b.id"
          :title="`${b.name} — ${b.description}`"
          class="badge-item"
        >
          <span style="color: var(--warning)"><AppIcon :name="b.icon as IconName" :size="18" /></span>
          <div class="badge-name">{{ b.name }}</div>
        </div>
      </div>
    </AppSection>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading roadmap...</p>

    <AppSection v-if="store.roadmap.length && !loading" title="Roadmap" icon="map">
      <template #action>
        <span class="map-subject">
          <AppIcon name="book" :size="13" />
          {{ store.currentSubject?.name }}
        </span>
      </template>
      <div class="map-snake" ref="trackRef">
        <svg v-if="svgW" class="snake-svg" :width="svgW" :height="svgH">
          <path :d="pathD" class="snake-path" />
          <path
            v-for="i in arrow?.n"
            :key="`a${i}`"
            class="snake-arrow"
            :style="{
              offsetPath: `path('${arrow?.path}')`,
              animationDelay: `-${((i - 1) / (arrow?.n || 1)) * 1.6}s`
            }"
            d="M -7 9 L 7 0 L -7 -9"
          />
        </svg>
        <div
          v-for="i in radar?.n"
          :key="`r${i}`"
          class="radar-ring"
          :style="{
            left: (radar?.x || 0) + 'px',
            top: (radar?.y || 0) + 'px',
            animationDelay: `-${((i - 1) / (radar?.n || 1)) * 1.6}s`
          }"
        ></div>
        <div
          v-for="(row, ri) in rows"
          :key="ri"
          class="snake-row"
          :class="{ reverse: ri % 2 === 1 }"
        >
          <div
            v-for="(item, cidx) in row"
            :key="item.id"
            class="roadmap-step"
            :class="{ boss: item.isFinal }"
          >
            <div
              class="roadmap-node"
              :class="[item.status.toLowerCase(), { blink: item.id === currentAvailableId }]"
              @mouseenter="showTip($event, item, ri * perRow + cidx)"
              @mouseleave="hideTip"
              @click="startQuiz(item)"
            >
              <AppIcon v-if="item.isFinal" name="crown" :size="20" />
              <AppIcon v-else-if="item.status === 'COMPLETED'" name="check" :size="18" />
              <AppIcon v-else :name="stepIcon(ri * perRow + cidx)" :size="18" />
            </div>
            <AppBadge
              :variant="item.status.toLowerCase() as any"
              class="step-status"
            >{{ statusLabel[item.status] }}</AppBadge>
            <div class="step-label">{{ cleanQuizTitle(item.title) }}</div>
            <div class="step-sub muted">{{ item.points }} pts · {{ item.duration }}m</div>
          </div>
        </div>
      </div>
    </AppSection>
  </div>

  <div
    v-if="tip"
    class="map-tooltip"
    :class="tip.placement"
    :style="{ left: tip.left + 'px', top: tip.y + 'px' }"
  >
    <div v-if="tip.placement === 'top'" class="tt-arrow-bottom" :style="{ left: tip.arrowLeft + 'px' }"></div>
    <div v-if="tip.placement === 'bottom'" class="tt-arrow-top" :style="{ left: tip.arrowLeft + 'px' }"></div>
    <div class="tt-glow" :class="tip.item.isFinal ? 'boss' : ''"></div>
    <div class="tt-icon" :class="tip.item.status.toLowerCase()">
      <AppIcon
        :name="tip.item.isFinal ? 'crown' : tip.item.status === 'COMPLETED' ? 'check' : stepIcon(tip.idx)"
        :size="24"
      />
    </div>
    <div class="tt-status" :class="tip.item.status.toLowerCase()">{{ statusLabel[tip.item.status] }}</div>
    <div class="tt-title">{{ cleanQuizTitle(tip.item.title) }}</div>
    <div class="tt-desc">{{ tip.item.description || tip.item.topic || 'Quizzes' }}</div>
    <div class="tt-meta">
      <span class="tt-chip"><AppIcon name="clock" :size="12" /> {{ tip.item.duration }} min</span>
      <span class="tt-chip"><AppIcon name="trophy" :size="12" /> {{ tip.item.points }} pts</span>
    </div>
  </div>
</template>

<style scoped>
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px;
  margin-bottom: 14px;
}

.hero { margin-bottom: 14px; }

.app-section + .app-section { margin-top: 14px; }

@media (max-width: 640px) {
  .hero { margin-bottom: 8px; }
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
    margin-bottom: 8px;
  }
  .app-section + .app-section { margin-top: 8px; }
  .stats-row .stat { padding: 8px 4px; }
  .stats-row .stat .value { font-size: 1rem; }
  .stats-row .stat .label { font-size: 0.58rem; }
}

@media (min-width: 641px) {
  .stats-row {
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
}

.badges-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}
.badge-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid var(--primary);
  background: var(--selected);
  opacity: 1;
}
.badge-item.earned {
  opacity: 1;
  border-color: var(--primary);
  background: var(--selected);
}
.badge-name { font-size: 0.8rem; font-weight: 700; }

.badge-count {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--selected);
  color: var(--primary);
  font-weight: 700;
  font-size: 0.75rem;
  white-space: nowrap;
}

.map-subject {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--selected);
  color: var(--primary);
  font-weight: 700;
  font-size: 0.75rem;
  white-space: nowrap;
}

.app-section :deep(.section-top) {
  position: relative;
  z-index: 6;
}

.map-snake {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.snake-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}
.snake-path {
  fill: none;
  stroke: var(--border);
  stroke-width: 3;
  stroke-linecap: butt;
  stroke-linejoin: miter;
}
.snake-arrow {
  fill: var(--primary);
  stroke: none;
  offset-rotate: auto;
  animation: snakeFlow 1.6s linear infinite;
}
@keyframes snakeFlow {
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
}

.radar-ring {
  position: absolute;
  width: 44px;
  height: 44px;
  margin-left: -22px;
  margin-top: -22px;
  border-radius: 50%;
  border: 3px solid var(--primary);
  opacity: 0;
  z-index: 4;
  pointer-events: none;
  animation: radar 1.6s ease-out infinite;
}
@keyframes radar {
  0% { transform: scale(1); opacity: 0.9; }
  100% { transform: scale(2.6); opacity: 0; }
}

.snake-row {
  display: flex;
  justify-content: center;
}
.snake-row.reverse {
  flex-direction: row-reverse;
}

.roadmap-step {
  position: relative;
  z-index: 5;
  flex: 0 0 110px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.roadmap-node {
  position: relative;
  z-index: 2;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 2px solid var(--border);
  background: var(--input-bg);
  color: var(--muted);
  font-weight: 800;
  font-size: 0.9rem;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  cursor: pointer;
}
.roadmap-node:hover {
  transform: scale(1.12);
  box-shadow: 0 8px 22px rgba(108, 140, 255, 0.3);
}
.roadmap-node.locked {
  border-color: var(--border);
  color: var(--muted);
  cursor: not-allowed;
}
.roadmap-node.locked:hover { transform: none; box-shadow: none; }
.roadmap-node.available {
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  border-color: transparent;
  color: #fff;
  animation: availablePulse 1.6s ease-in-out infinite;
}
@keyframes availablePulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(108, 140, 255, 0.55); }
  50% { box-shadow: 0 0 0 12px rgba(108, 140, 255, 0); }
}
.roadmap-node.in_progress {
  background: linear-gradient(135deg, var(--warning), #ff8a3c);
  border-color: transparent;
  color: #fff;
  animation: inProgressPulse 1.6s ease-in-out infinite;
}
@keyframes inProgressPulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 181, 71, 0.6); }
  50% { transform: scale(1.08); box-shadow: 0 0 0 14px rgba(255, 181, 71, 0); }
}
.roadmap-node.completed {
  background: linear-gradient(135deg, var(--success), #1dbd72);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 6px 16px rgba(53, 208, 127, 0.35);
}

.roadmap-node.blink {
  z-index: 3;
}

.boss .roadmap-node {
  background: linear-gradient(135deg, var(--warning), var(--danger));
  border-color: transparent;
  color: #fff;
  box-shadow: 0 6px 18px rgba(255, 92, 122, 0.35);
}
.boss .step-label { font-weight: 800; color: var(--warning); font-size: 0.74rem; }

.map-tooltip {
  position: fixed;
  width: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 14px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);
  z-index: 200;
  pointer-events: none;
  text-align: center;
}
.map-tooltip.top {
  transform: translate(-50%, -100%);
}
.map-tooltip.bottom {
  transform: translate(-50%, 0);
}

.tt-arrow-bottom {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: var(--border);
}
.tt-arrow-top {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-bottom-color: var(--border);
}

.tt-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
}
.tt-glow.boss {
  background: linear-gradient(90deg, var(--warning), var(--danger));
}

.tt-icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--input-bg);
  color: var(--primary);
  border: 1px solid var(--border);
  margin-bottom: 2px;
}
.tt-icon.available { background: linear-gradient(135deg, var(--primary), var(--primary2)); color: #fff; border: none; }
.tt-icon.in_progress { background: linear-gradient(135deg, var(--warning), #ff8a3c); color: #fff; border: none; }
.tt-icon.completed { background: linear-gradient(135deg, var(--success), #1dbd72); color: #fff; border: none; }

.tt-status {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--input-bg);
  border: 1px solid var(--border);
}
.tt-status.available { color: var(--primary); }
.tt-status.in_progress { color: var(--warning); }
.tt-status.completed { color: var(--success); }
.tt-status.locked { color: var(--muted); }

.tt-title {
  font-weight: 800;
  font-size: 0.92rem;
  color: var(--text);
  margin-top: 3px;
}
.tt-desc {
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.45;
}

.tt-meta {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 6px;
}
.tt-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  font-size: 0.68rem;
  color: var(--muted);
}

.step-label {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 0.74rem;
  font-weight: 600;
  line-height: 1.2;
  word-break: break-word;
}
.step-sub {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 0.66rem;
}
.step-status {
  position: relative;
  z-index: 5;
  align-self: center;
}
</style>
