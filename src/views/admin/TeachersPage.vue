<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { openModal } from '../../stores/modal'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppTable, { type AppColumn, type AppFilter } from '../../components/AppTable.vue'
import AppConfirmModal from '../../components/AppConfirmModal.vue'

interface TeacherUser {
  id: number
  email: string
  name: string
  role: string
  classIds?: number[]
  classNames?: string[]
}

const teachers = ref<TeacherUser[]>([])
const classOptions = ref<any[]>([])
const view = ref<'list' | 'grid'>('list')
const error = ref('')
const message = ref('')
const inviteEmail = ref('')
const inviteName = ref('')
const invitePassword = ref('')
const inviteMsg = ref('')
const assignTeacher = ref<TeacherUser | null>(null)
const assignClassIds = ref<number[]>([])
const assignMsg = ref('')

const columns: AppColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', slot: 'role' },
  { key: 'classNames', label: 'Teaches Classes', slot: 'classes' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

const filters: AppFilter[] = [
  {
    key: 'role',
    label: 'Role',
    options: [
      { value: 'SUPER_ADMIN', label: 'Admin' },
      { value: 'TEACHER', label: 'Teachers' }
    ]
  }
]

const roleLabel = (role: string) => (role === 'SUPER_ADMIN' ? 'Admin' : 'Teachers')

async function load() {
  const [t, c] = await Promise.all([api.get<any>('/admin/teachers'), api.get<any>('/admin/classes')])
  teachers.value = t
  classOptions.value = c.classes
}

async function invite() {
  inviteMsg.value = ''
  try {
    const data = await api.post<{ user: TeacherUser }>('/admin/teachers/invite', {
      name: inviteName.value,
      email: inviteEmail.value,
      password: invitePassword.value
    })
    inviteMsg.value = `Teachers ${data.user.name} has been invited`
    inviteEmail.value = ''
    inviteName.value = ''
    invitePassword.value = ''
    await load()
  } catch (e) {
    inviteMsg.value = (e as Error).message
  }
}

function openAssign(t: TeacherUser) {
  assignTeacher.value = t
  assignClassIds.value = [...(t.classIds ?? [])]
  assignMsg.value = ''
}

function toggleClass(id: number) {
  const i = assignClassIds.value.indexOf(id)
  if (i >= 0) assignClassIds.value.splice(i, 1)
  else assignClassIds.value.push(id)
}

async function saveAssign() {
  if (!assignTeacher.value) return
  assignMsg.value = ''
  try {
    await api.put(`/admin/teachers/${assignTeacher.value.id}/classes`, { classIds: assignClassIds.value })
    assignMsg.value = 'Teacher classes updated'
    await load()
  } catch (e) {
    assignMsg.value = (e as Error).message
  }
}

onMounted(() => {
  load().catch((e) => (error.value = (e as Error).message))
})
</script>

<template>
  <div>
    <AppHero
      title="Teachers"
      :subtitle="`Manage teacher accounts and classes (${teachers.length})`"
      icon="award"
    />
    <p v-if="error" class="error">{{ error }}</p>

    <div class="card" style="margin-bottom: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 10px">Invite New Teacher</h3>
      <div style="display: flex; gap: 8px; flex-wrap: wrap">
        <input v-model="inviteName" placeholder="Name" style="flex: 1; min-width: 140px" />
        <input v-model="inviteEmail" type="email" placeholder="Email" style="flex: 1; min-width: 160px" />
        <input v-model="invitePassword" type="password" placeholder="Password" style="flex: 1; min-width: 120px" />
        <AppButton variant="primary" @click="invite"><AppIcon name="users" :size="16" /> Invite</AppButton>
      </div>
      <p v-if="inviteMsg" :class="inviteMsg.startsWith('Teachers') ? 'muted' : 'error'" style="margin-top: 8px">{{ inviteMsg }}</p>
    </div>

    <AppTable
      :columns="columns"
      :rows="teachers"
      :filters="filters"
      :search-keys="['name', 'email']"
      search-placeholder="Search name or email..."
      show-toggle
      v-model:view="view"
    >
      <template #role="{ value }">
        <AppBadge :variant="value === 'SUPER_ADMIN' ? 'completed' : 'available'">{{ roleLabel(value) }}</AppBadge>
      </template>
      <template #classes="{ row }">
        <span v-if="row.classNames?.length" class="muted">{{ row.classNames.join(', ') }}</span>
        <span v-else class="muted">—</span>
      </template>
      <template #actions="{ row }">
        <AppButton size="sm" @click="openAssign(row)">
          <AppIcon name="school" :size="15" /> Atur Class
        </AppButton>
      </template>
    </AppTable>

    <div v-if="assignTeacher" class="card" style="margin-top: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 10px">
        Assign classes taught: <b>{{ assignTeacher.name }}</b>
      </h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        <AppButton
          v-for="c in classOptions"
          :key="c.id"
          :variant="assignClassIds.includes(c.id) ? 'primary' : 'ghost'"
          size="sm"
          @click="toggleClass(c.id)"
        >
          <AppIcon v-if="assignClassIds.includes(c.id)" name="check" :size="15" />
          {{ c.name }}
        </AppButton>
      </div>
      <p v-if="assignMsg" :class="assignMsg.startsWith('Class') ? 'muted' : 'error'" style="margin-top: 8px">{{ assignMsg }}</p>
      <div style="display: flex; gap: 8px; margin-top: 12px">
        <AppButton variant="primary" @click="saveAssign">Save</AppButton>
        <AppButton @click="assignTeacher = null">Close</AppButton>
      </div>
    </div>
  </div>
</template>
