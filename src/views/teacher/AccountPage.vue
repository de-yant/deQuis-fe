<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../services/api'
import { toast } from '../../stores/toast'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'

interface TeacherUser {
  id: number
  email: string
  name: string
  role: string
  classNames?: string[]
}

const router = useRouter()
const teacher = ref<TeacherUser | null>(null)
const name = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const error = ref('')
const nameMsg = ref('')
const pwdMsg = ref('')

const roleLabel = (r: string) => (r === 'SUPER_ADMIN' ? 'Admin' : 'Teacher')

async function loadClasses() {
  try {
    const data = await api.get<{ classes: any[] }>('/admin/me/classes')
    if (teacher.value) teacher.value.classNames = data.classes.map((c) => c.name)
  } catch (e) {
    console.error(e)
  }
}

async function saveName() {
  nameMsg.value = ''
  try {
    const data = await api.put<{ user: TeacherUser }>('/admin/account', { name: name.value })
    teacher.value = data.user
    teacher.value.classNames = teacher.value?.classNames ?? []
    localStorage.setItem('dequis_teacher', JSON.stringify(data.user))
    nameMsg.value = 'Updated'
    loadClasses()
  } catch (e) {
    nameMsg.value = (e as Error).message
  }
}

async function changePassword() {
  pwdMsg.value = ''
  error.value = ''
  try {
    await api.put('/admin/account/password', {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value
    })
    pwdMsg.value = 'Password changed'
    currentPassword.value = ''
    newPassword.value = ''
  } catch (e) {
    pwdMsg.value = (e as Error).message
  }
}

onMounted(async () => {
  const saved = localStorage.getItem('dequis_teacher')
  if (saved) teacher.value = JSON.parse(saved)
  name.value = teacher.value?.name ?? ''
  try { await loadClasses() } catch (e) { error.value = (e as Error).message }
})
</script>

<template>
  <div class="container" style="max-width: 640px">
    <!-- Profile Card -->
    <div class="card hero-card" style="margin-bottom: 14px">
      <div class="profile-header">
        <div class="profile-avatar">
          <AppIcon name="user" :size="28" />
        </div>
        <div class="profile-info">
          <div class="profile-name">{{ teacher?.name }}</div>
          <div class="profile-meta">
            <span>{{ teacher?.email }}</span>
            <AppBadge :variant="teacher?.role === 'SUPER_ADMIN' ? 'completed' : 'available'">
              {{ roleLabel(teacher?.role || '') }}
            </AppBadge>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom: 14px">
      <div class="section-title">Name</div>
      <div style="display: flex; gap: 8px; margin-top: 8px">
        <input v-model="name" style="flex: 1" />
        <AppButton variant="primary" @click="saveName">Save</AppButton>
      </div>
      <p v-if="nameMsg" :class="nameMsg.includes('success') ? 'muted' : 'error'" style="margin-top: 8px">{{ nameMsg }}</p>
    </div>

    <div class="card" style="margin-bottom: 14px">
      <div class="section-title">Classes Taught</div>
      <p class="muted" style="font-size: 0.85rem; margin-top: 8px">
        {{ teacher?.classNames?.join(', ') || 'No classes assigned yet' }}
      </p>
    </div>

    <div class="card" style="margin-bottom: 14px">
      <div class="section-title">Change Password</div>
      <label class="field-label">Current password</label>
      <input v-model="currentPassword" type="password" style="margin-bottom: 10px" />
      <label class="field-label">New password (min 6 chars)</label>
      <input v-model="newPassword" type="password" style="margin-bottom: 10px" />
      <p v-if="pwdMsg" :class="pwdMsg.includes('success') ? 'muted' : 'error'">{{ pwdMsg }}</p>
      <AppButton variant="primary" @click="changePassword">
        <AppIcon name="lock" :size="16" /> Change Password
      </AppButton>
    </div>

    <div class="card-actions">
      <AppButton variant="ghost" @click="router.push('/')">
        <AppIcon name="arrow-left" :size="16" /> Back to Home
      </AppButton>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.profile-header {
  display: flex;
  align-items: center;
  gap: 14px;
}
.profile-avatar {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
}
.profile-info { flex: 1; }
.profile-name { font-weight: 700; font-size: 1.1rem; }
.profile-meta { display: flex; align-items: center; gap: 8px; margin-top: 2px; }
.section-title { font-size: 0.95rem; margin-bottom: 4px; }
.field-label { font-size: 0.8rem; color: var(--muted); display: block; margin-bottom: 4px; }
.hero-card {
  position: relative;
  border: 1px solid var(--border);
  overflow: hidden;
  border-radius: 20px;
  background: var(--card);
  transition: box-shadow 0.2s ease;
}
.hero-card:hover { box-shadow: 0 14px 40px rgba(0, 0, 0, 0.15); }
.hero-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 24px;
  right: 24px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary), var(--primary2), transparent);
  opacity: 0.7;
}
.card-actions { margin-top: 14px; }
</style>
