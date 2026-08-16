<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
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

const teacher = ref<TeacherUser | null>(null)
const name = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const error = ref('')
const nameMsg = ref('')
const pwdMsg = ref('')

const roleLabel = (r: string) => (r === 'SUPER_ADMIN' ? 'Admin' : 'Teachers')

async function loadClasses() {
  const data = await api.get<{ classes: any[] }>('/admin/me/classes')
  if (teacher.value) teacher.value.classNames = data.classes.map((c) => c.name)
}

async function saveName() {
  nameMsg.value = ''
  try {
    const data = await api.put<{ user: TeacherUser }>('/admin/account', { name: name.value })
    teacher.value = data.user
    teacher.value.classNames = teacher.value?.classNames ?? []
    localStorage.setItem('dequis_teacher', JSON.stringify(data.user))
    nameMsg.value = 'Name diperbarui'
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
    pwdMsg.value = 'Password changed successfully'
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
  try {
    await loadClasses()
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <div style="max-width: 640px">
    <AppHero title="Account" subtitle="Profile and account security" icon="user" />

    <div class="card" style="margin-bottom: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 12px">Profile</h3>
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 14px">
        <div
          style="width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; background: var(--input-bg); border: 1px solid var(--border); color: var(--primary)"
        >
          <AppIcon name="user" :size="26" />
        </div>
        <div>
          <div style="font-weight: 700">{{ teacher?.name }}</div>
          <div class="muted" style="font-size: 0.85rem">{{ teacher?.email }}</div>
        </div>
        <AppBadge :variant="teacher?.role === 'SUPER_ADMIN' ? 'completed' : 'available'">
          {{ roleLabel(teacher?.role || '') }}
        </AppBadge>
      </div>

      <label class="muted" style="font-size: 0.8rem">Name</label>
      <div style="display: flex; gap: 8px; margin-top: 6px">
        <input v-model="name" />
        <AppButton variant="primary" @click="saveName">Save</AppButton>
      </div>
      <p v-if="nameMsg" :class="nameMsg.startsWith('Name') ? 'muted' : 'error'" style="margin-top: 8px">{{ nameMsg }}</p>
    </div>

    <div class="card" style="margin-bottom: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 4px">Class yang diajar</h3>
      <p class="muted" style="font-size: 0.85rem; margin-bottom: 12px">{{ teacher?.classNames?.join(', ') || 'Not yet ada kelas' }}</p>
    </div>

    <div class="card">
      <h3 style="font-size: 0.95rem; margin-bottom: 12px">Change Password</h3>
      <label class="muted" style="font-size: 0.8rem">Current password</label>
      <input v-model="currentPassword" type="password" style="margin-bottom: 10px" />
      <label class="muted" style="font-size: 0.8rem">New password (min 6 chars)</label>
      <input v-model="newPassword" type="password" style="margin-bottom: 10px" />
      <p v-if="pwdMsg" :class="pwdMsg.startsWith('Password successfully') ? 'muted' : 'error'">{{ pwdMsg }}</p>
      <AppButton variant="primary" @click="changePassword">
        <AppIcon name="lock" :size="16" /> Change Password
      </AppButton>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>
