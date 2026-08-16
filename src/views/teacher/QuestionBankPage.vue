<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { toast } from '../../stores/toast'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'
import AppModal from '../../components/AppModal.vue'

const items = ref<any[]>([])
const subjects = ref<any[]>([])
const quizzes = ref<any[]>([])
const loading = ref(false)
const error = ref('')

const showForm = ref(false)
const editingId = ref(0)
const form = ref({ subjectId: '', question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', points: 10 })

const showAttach = ref(false)
const attachQuizId = ref('')
const attachSelected = ref<number[]>([])

const columns: AppColumn[] = [
  { key: 'question', label: 'Question' },
  { key: 'subjectName', label: 'Subject' },
  { key: 'correctAnswer', label: 'Jawaban', align: 'center' },
  { key: 'points', label: 'Points', align: 'center' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [q, s, z] = await Promise.all([
      api.get<any>('/admin/question-bank'),
      api.get<any>('/admin/subjects'),
      api.get<any>('/admin/quizzes')
    ])
    items.value = q.items
    subjects.value = s.subjects
    quizzes.value = z.quizzes
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function openAdd() {
  editingId.value = 0
  form.value = { subjectId: '', question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', points: 10 }
  showForm.value = true
}

function openEdit(item: any) {
  editingId.value = item.id
  form.value = {
    subjectId: item.subjectId,
    question: item.question,
    optionA: item.optionA,
    optionB: item.optionB,
    optionC: item.optionC,
    optionD: item.optionD,
    correctAnswer: item.correctAnswer,
    points: item.points
  }
  showForm.value = true
}

async function save() {
  try {
    if (editingId.value) {
      await api.put(`/admin/question-bank/${editingId.value}`, { ...form.value, subjectId: Number(form.value.subjectId) })
      toast.success('Question bank diperbarui')
    } else {
      await api.post('/admin/question-bank', { ...form.value, subjectId: Number(form.value.subjectId) })
      toast.success('Question bank ditambahkan')
    }
    showForm.value = false
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

async function remove(item: any) {
  try {
    await api.delete(`/admin/question-bank/${item.id}`)
    toast.success('Question bank dihapus')
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

function openAttach() {
  attachQuizId.value = ''
  attachSelected.value = []
  showAttach.value = true
}

async function attach() {
  if (!attachQuizId.value || !attachSelected.value.length) {
    toast.warning('Select a quiz and at least 1 question')
    return
  }
  try {
    const r = await api.post<{ added: number }>(`/admin/quizzes/${attachQuizId.value}/bank-questions`, { ids: attachSelected.value })
    toast.success(`${r.added} questions added to quiz`)
    showAttach.value = false
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AppHero title="Question Bank" subtitle="Reusable question bank for quizzes" icon="book" />
    <p v-if="error" class="error">{{ error }}</p>

    <div style="display: flex; gap: 10px; margin-bottom: 14px; flex-wrap: wrap">
      <AppButton variant="primary" @click="openAdd"><AppIcon name="check" :size="16" /> Add Question</AppButton>
      <AppButton variant="ghost" @click="openAttach"><AppIcon name="box" :size="16" /> Pasang ke Quizzes</AppButton>
    </div>

    <AppTable :columns="columns" :rows="items">
      <template #actions="{ row }">
        <div style="display: flex; gap: 8px; justify-content: flex-end">
          <AppButton size="sm" @click="openEdit(row)"><AppIcon name="pencil" :size="14" /> Edit</AppButton>
          <AppButton size="sm" variant="danger" @click="remove(row)"><AppIcon name="trash" :size="14" /> Delete</AppButton>
        </div>
      </template>
    </AppTable>

    <AppModal v-model:open="showForm" :title="editingId ? 'Edit Question Bank' : 'Add Question Bank'" width="520px" @close="showForm = false">
      <div style="display: grid; gap: 10px">
        <select v-model="form.subjectId">
          <option value="">-- Select subject --</option>
          <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
        <input v-model="form.question" placeholder="Question" />
        <input v-model="form.optionA" placeholder="Option A" />
        <input v-model="form.optionB" placeholder="Option B" />
        <input v-model="form.optionC" placeholder="Option C" />
        <input v-model="form.optionD" placeholder="Option D" />
        <div style="display: flex; gap: 10px">
          <select v-model="form.correctAnswer" style="flex: 1">
            <option value="A">Answer A</option><option value="B">Answer B</option>
            <option value="C">Answer C</option><option value="D">Answer D</option>
          </select>
          <input v-model.number="form.points" type="number" placeholder="Points" style="width: 100px" />
        </div>
      </div>
      <template #footer>
        <AppButton variant="ghost" @click="showForm = false">Cancel</AppButton>
        <AppButton variant="primary" @click="save">Save</AppButton>
      </template>
    </AppModal>

    <AppModal v-model:open="showAttach" title="Pasang Question ke Quizzes" width="520px" @close="showAttach = false">
      <select v-model="attachQuizId" style="margin-bottom: 10px">
        <option value="">-- Select quiz --</option>
        <option v-for="z in quizzes" :key="z.id" :value="z.id">{{ z.subject?.name }} — {{ z.title }}</option>
      </select>
      <div style="max-height: 260px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px">
        <label v-for="i in items" :key="i.id" style="display: flex; gap: 8px; align-items: center; padding: 8px; border: 1px solid var(--border); border-radius: 10px">
          <input v-model="attachSelected" type="checkbox" :value="i.id" />
          <span style="font-size: 0.85rem">{{ i.question }}</span>
        </label>
      </div>
      <template #footer>
        <AppButton variant="ghost" @click="showAttach = false">Cancel</AppButton>
        <AppButton variant="primary" @click="attach">Pasang</AppButton>
      </template>
    </AppModal>
  </div>
</template>
