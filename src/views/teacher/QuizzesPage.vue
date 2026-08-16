<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { toast } from '../../stores/toast'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppTable, { type AppColumn, type AppFilter } from '../../components/AppTable.vue'
import AppModal from '../../components/AppModal.vue'

const quizzes = ref<any[]>([])
const teachers = ref<any[]>([])
const error = ref('')
const view = ref<'list' | 'grid'>('list')

const showEdit = ref(false)
const editId = ref(0)
const form = ref<any>({ title: '', topic: '', description: '', orderNumber: 1, duration: 30, points: 100, status: 'ACTIVE', isFinal: false, scheduledStartAt: '', scheduledEndAt: '' })
const collabIds = ref<number[]>([])

const columns: AppColumn[] = [
  { key: 'subjectName', label: 'Subjects' },
  { key: 'title', label: 'Quizzes', slot: 'title' },
  { key: 'topic', label: 'Topik' },
  { key: 'duration', label: 'Durasi', align: 'center' },
  { key: 'points', label: 'Points', align: 'center' },
  { key: 'status', label: 'Status', align: 'center', slot: 'status' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

const filters: AppFilter[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'ACTIVE', label: 'Active' },
      { value: 'INACTIVE', label: 'Inactive' }
    ]
  }
]

function toLocalInput(d: string | null) {
  if (!d) return ''
  const dt = new Date(d)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`
}

function openEdit(q: any) {
  editId.value = q.id
  form.value = {
    title: q.title,
    topic: q.topic,
    description: q.description || '',
    orderNumber: q.orderNumber,
    duration: q.duration,
    points: q.points,
    status: q.status,
    isFinal: !!q.isFinal,
    scheduledStartAt: toLocalInput(q.scheduledStartAt),
    scheduledEndAt: toLocalInput(q.scheduledEndAt)
  }
  showEdit.value = true
  api.get<any>(`/admin/quizzes/${q.id}/teachers`).then((d) => {
    collabIds.value = d.teachers.map((t: any) => t.id)
  }).catch(() => (collabIds.value = []))
}

async function saveEdit() {
  try {
    await api.put(`/admin/quizzes/${editId.value}`, {
      ...form.value,
      scheduledStartAt: form.value.scheduledStartAt || null,
      scheduledEndAt: form.value.scheduledEndAt || null
    })
    await api.put(`/admin/quizzes/${editId.value}/teachers`, { userIds: collabIds.value })
    toast.success('Quizzes diperbarui')
    showEdit.value = false
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

async function load() {
  try {
    const [q, t] = await Promise.all([
      api.get<any>('/admin/quizzes'),
      api.get<any>('/admin/teachers')
    ])
    quizzes.value = q.quizzes.map((x: any) => ({ ...x, subjectName: x.subject?.name ?? '—' }))
    teachers.value = t.filter((x: any) => x.role === 'TEACHER')
  } catch (e) {
    error.value = (e as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AppHero
      title="Quizzes"
      :subtitle="`List of quizzes and roadmap (${quizzes.length})`"
      icon="box"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <AppTable
      :columns="columns"
      :rows="quizzes"
      :filters="filters"
      :search-keys="['title', 'topic', 'subjectName']"
      search-placeholder="Search quiz, topic, or subject..."
      show-toggle
      page-size="5"
      v-model:view="view"
    >
      <template #title="{ row }">
        <span>{{ row.title }} <AppBadge v-if="row.isFinal" variant="expired">Boss</AppBadge></span>
      </template>
      <template #status="{ value }">
        <AppBadge :variant="value === 'ACTIVE' ? 'completed' : 'locked'">{{ value }}</AppBadge>
      </template>
      <template #actions="{ row }">
        <AppButton size="sm" @click="openEdit(row)"><AppIcon name="pencil" :size="14" /> Edit</AppButton>
      </template>
    </AppTable>

    <AppModal v-model:open="showEdit" title="Edit Quizzes" width="520px" @close="showEdit = false">
      <div style="display: grid; gap: 10px">
        <input v-model="form.title" placeholder="Quiz title" />
        <div style="display: flex; gap: 10px">
          <input v-model.number="form.orderNumber" type="number" placeholder="Urutan" style="flex: 1" />
          <input v-model.number="form.duration" type="number" placeholder="Duration (min)" style="flex: 1" />
          <input v-model.number="form.points" type="number" placeholder="Points" style="flex: 1" />
        </div>
        <select v-model="form.status">
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <label style="display: flex; align-items: center; gap: 8px">
          <input v-model="form.isFinal" type="checkbox" />
          <b>Final / Boss Quiz</b>
        </label>
        <div style="display: flex; gap: 10px">
          <input v-model="form.scheduledStartAt" type="datetime-local" style="flex: 1" />
          <input v-model="form.scheduledEndAt" type="datetime-local" style="flex: 1" />
        </div>
        <div>
          <div class="muted" style="font-size: 0.8rem; margin-bottom: 6px">Collaborators (other teachers)</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            <AppButton
              v-for="t in teachers"
              :key="t.id"
              size="sm"
              :variant="collabIds.includes(t.id) ? 'primary' : 'ghost'"
              @click="collabIds.includes(t.id) ? collabIds.splice(collabIds.indexOf(t.id), 1) : collabIds.push(t.id)"
            >
              {{ collabIds.includes(t.id) ? '✓ ' : '' }}{{ t.name }}
            </AppButton>
          </div>
        </div>
      </div>
      <template #footer>
        <AppButton variant="ghost" @click="showEdit = false">Cancel</AppButton>
        <AppButton variant="primary" @click="saveEdit">Save</AppButton>
      </template>
    </AppModal>
  </div>
</template>
