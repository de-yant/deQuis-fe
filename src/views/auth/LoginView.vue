<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentStore } from '../../stores/student'
import { api, setToken, ApiError } from '../../services/api'
import ThemeToggle from '../../components/ThemeToggle.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppModal from '../../components/AppModal.vue'
import { openModal } from '../../stores/modal'
import StudentLoginFlow from '../../components/StudentLoginFlow.vue'

interface TeacherUser { id: number; email: string; name: string; role: string }
interface StudentData {
  token: string
  student: { id: number; nisn: string; name: string; nickname: string | null; classId: number; className: string | null }
}

const store = useStudentStore()
const router = useRouter()

const identifier = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const pinRequired = ref(false)
const pinNisn = ref('')
const pinValue = ref('')
const pinLoading = ref(false)

const mode = computed(() => {
  const v = identifier.value.trim()
  if (!v) return 'kosong'
  if (/^\d+$/.test(v)) return 'nisn'
  if (v.includes('@')) return 'email'
  return 'lain'
})

const modeHint = computed(() => {
  if (mode.value === 'nisn') return 'Student NISN - sign in as Student'
  if (mode.value === 'email') return 'Teacher email - sign in as Teacher/Admin'
  if (mode.value === 'lain') return 'Enter NISN (number) or teacher email'
  return ''
})

function saveTeacherSession(data: { token: string; user: TeacherUser }) {
  setToken(data.token, 'teacher')
  localStorage.setItem('dequis_teacher', JSON.stringify(data.user))
}

function setupStudentSession(data: StudentData) {
  store.token = data.token
  store.student = data.student
  setToken(null, 'teacher')
  localStorage.removeItem('dequis_teacher')
  setToken(data.token, 'student')
  localStorage.setItem('dequis_student', JSON.stringify(data.student))
}

function openStudentFlow(data: StudentData) {
  openModal(StudentLoginFlow, {
    title: 'Choose Subject',
    width: '480px',
    props: {
      student: {
        id: data.student.id,
        nisn: data.student.nisn,
        name: data.student.name,
        className: data.student.className || ''
      }
    }
  })
}

async function studentLogin(nisn: string, pin?: string) {
  loading.value = true
  error.value = ''
  try {
    const data = await api.post<StudentData>('/student/login', { nisn, pin })
    setupStudentSession(data)
    openStudentFlow(data)
  } catch (e) {
    const err = e as ApiError
    if (err.data?.requiresPin) {
      pinRequired.value = true
      pinNisn.value = nisn
      pinValue.value = ''
    } else {
      error.value = err.message
    }
  } finally {
    loading.value = false
  }
}

async function confirmPin() {
  if (!pinValue.value.trim()) {
    error.value = 'Enter Class PIN'
    return
  }
  pinLoading.value = true
  error.value = ''
  try {
    const data = await api.post<StudentData>('/student/login', { nisn: pinNisn.value, pin: pinValue.value.trim() })
    setupStudentSession(data)
    pinRequired.value = false
    openStudentFlow(data)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    pinLoading.value = false
  }
}

async function submit() {
  const id = identifier.value.trim()
  if (!id || mode.value === 'lain') {
    error.value = 'Enter NISN (number) or teacher email'
    return
  }
  if (mode.value === 'nisn') {
    await studentLogin(id)
  } else {
    loading.value = true
    error.value = ''
    try {
      setToken(null, 'student')
      localStorage.removeItem('dequis_student')
      const data = await api.post<{ token: string; user: TeacherUser }>('/auth/teacher/login', {
        email: id,
        password: password.value
      })
      saveTeacherSession(data)
      router.push(data.user.role === 'SUPER_ADMIN' ? '/admin' : '/teacher')
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }
}
</script>

<template>
  <div class="container" style="max-width: 420px; display: grid; place-items: center; min-height: 100vh">
    <div style="position: fixed; top: 10px; right: 16px; text-align: right">
      <div class="brand-by">by <b>HaryantoLabs</b></div>
      <div style="margin-top: 4px"><ThemeToggle /></div>
    </div>
    <div class="card" style="width: 100%; padding: 28px">
      <div style="text-align: center; margin-bottom: 22px">
        <div style="display: grid; place-items: center; margin-bottom: 10px; color: var(--primary)">
          <AppIcon name="brain" :size="44" />
        </div>
        <div class="brand-main" style="font-size: 1.8rem">deQuis</div>
        <div class="tagline" style="margin-top: 10px">Quiz. Challenge. Rank.</div>
      </div>

      <form @submit.prevent="submit">
        <input
          v-model="identifier"
          placeholder="NISN or Email"
          style="margin-bottom: 8px"
          autofocus
        />
        <p v-if="modeHint" class="muted" style="font-size: 0.75rem; margin-bottom: 8px">{{ modeHint }}</p>

        <input
          v-if="mode === 'email'"
          v-model="password"
          type="password"
          placeholder="Teacher password"
          style="margin-bottom: 8px"
        />

        <p v-if="error" class="error">{{ error }}</p>
        <AppButton type="submit" variant="primary" block size="lg" :loading="loading" style="margin-top: 12px">
          START
        </AppButton>
      </form>
    </div>
  </div>

  <AppModal v-model:open="pinRequired" title="Enter PIN Class" width="400px" @close="pinRequired = false">
    <p class="muted" style="margin-bottom: 14px">Your class requires a PIN. Ask PIN ke guru.</p>
    <input
      v-model="pinValue"
      inputmode="numeric"
      placeholder="Class PIN"
      @keyup.enter="confirmPin"
    />
    <p v-if="error" class="error">{{ error }}</p>
    <template #footer>
      <AppButton variant="ghost" @click="pinRequired = false">Cancel</AppButton>
      <AppButton variant="primary" :loading="pinLoading" @click="confirmPin">
        <AppIcon name="check" :size="16" /> Login
      </AppButton>
    </template>
  </AppModal>
</template>

<style scoped>
.brand-main {
  font-weight: 800;
  letter-spacing: 0.5px;
  line-height: 1;
}
.brand-by {
  font-size: 0.62rem;
  font-weight: 300;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.brand-by b {
  font-weight: 700;
  font-size: 0.75rem;
  background: inherit;
  -webkit-background-clip: text;
  background-clip: text;
}
</style>
