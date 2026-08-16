<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../services/api'
import { useStudentStore } from '../stores/student'
import { closeModal } from '../stores/modal'
import { toast } from '../stores/toast'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import AppSelect, { type SelectOption } from './AppSelect.vue'

const router = useRouter()
const store = useStudentStore()

let completed = false

const props = withDefaults(
  defineProps<{
    student: { id: number; nisn: string; name: string; className: string }
    logoutOnCancel?: boolean
  }>(),
  { logoutOnCancel: true }
)

onBeforeUnmount(() => {
  if (!completed && props.logoutOnCancel) store.logout()
})

const subjects = ref<any[]>([])
const selectedSubjectId = ref<number | ''>('')
const subjectCode = ref('')
const loading = ref(false)
const error = ref('')

const selectedSubject = computed(() => subjects.value.find((s) => s.id === selectedSubjectId.value) || null)

const subjectOptions = computed<SelectOption[]>(() =>
  subjects.value.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))
)

onMounted(async () => {
  try {
    const data = await api.get<{ subjects: any[] }>('/student/subjects')
    subjects.value = data.subjects.filter((s: any) => s.isActive)
  } catch (e) {
    error.value = (e as Error).message
  }
})

async function submit() {
  if (!selectedSubject.value) {
    error.value = 'Select a subject first'
    return
  }
  if (!subjectCode.value.trim()) {
    error.value = 'Enter kode mata pelajaran'
    return
  }
  error.value = ''
  loading.value = true
  try {
    await api.post(`/student/subjects/${selectedSubject.value.id}/validate-code`, { code: subjectCode.value.trim() })
    const subjectId = selectedSubject.value.id
    completed = true
    store.setCurrentSubject(subjectId)
    closeModal()
    toast.success(`Hi, ${props.student.name}!`, `Selamat datang di ${selectedSubject.value.name}`)
    router.push('/home')
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function cancel() {
  closeModal()
}
</script>

<template>
<div class="student-flow">
  <div class="identity">
    <div class="identity-avatar">
      <AppIcon name="user" :size="30" />
    </div>
    <div class="identity-text">
      <div class="identity-name">{{ props.student?.name }}</div>
      <div class="identity-meta">
        <span>NISN: {{ props.student?.nisn }}</span>
        <span class="identity-class">Class: {{ props.student?.className }}</span>
      </div>
    </div>
  </div>

  <p v-if="error" class="error">{{ error }}</p>

  <div class="field">
    <label class="field-label">Choose Subject</label>
    <AppSelect
      v-model="selectedSubjectId"
      :options="subjectOptions"
      placeholder="-- Select subject --"
      :disabled="loading"
    />
  </div>

  <div v-if="selectedSubject" class="field">
    <label class="field-label">Subject Code</label>
    <input
      :value="subjectCode"
      class="code-input"
      placeholder="Enter kode mata pelajaran"
      :disabled="loading"
      @input="subjectCode = ($event.target as HTMLInputElement).value.toUpperCase()"
      @keyup.enter="submit"
    />
  </div>

  <div class="actions">
    <AppButton variant="ghost" block @click="cancel">
      <AppIcon name="x" :size="16" /> Cancel
    </AppButton>
    <AppButton variant="primary" block size="lg" :loading="loading" @click="submit">
      <AppIcon name="check" :size="16" /> Continue
    </AppButton>
  </div>
</div>
</template>

<style scoped>
.identity {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: 14px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  margin-bottom: 18px;
}
.identity-avatar {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
}
.identity-name { font-weight: 800; font-size: 1.1rem; }
.identity-meta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  color: var(--muted);
  font-size: 0.82rem;
  margin-top: 2px;
}
.identity-class {
  background: var(--card);
  border: 1px solid var(--border);
  padding: 1px 8px;
  border-radius: 999px;
}

.field { margin-bottom: 14px; }
.field-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--muted);
  margin-bottom: 6px;
}

.code-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 2px solid var(--border);
  background: var(--input-bg);
  color: var(--text);
  font-size: 1rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}
.code-input:focus { outline: none; border-color: var(--primary); }

.actions {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}
</style>
