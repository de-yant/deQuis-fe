<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { openModal } from '../../stores/modal'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppBadge from '../../components/AppBadge.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'
import AppConfirmModal from '../../components/AppConfirmModal.vue'

interface ThemeRow {
  id: number
  code: string
  name: string
  tagline: string | null
  colorPrimary: string
  isActive: boolean
  subjectIds: number[]
  subjectNames: string[]
}

const themes = ref<ThemeRow[]>([])
const subjects = ref<any[]>([])
const form = ref({ id: 0, code: '', name: '', tagline: '', colorPrimary: '#6c8cff', subjectIds: [] as number[] })
const editing = ref(false)
const error = ref('')
const message = ref('')

const columns: AppColumn[] = [
  { key: 'name', label: 'Themes', slot: 'name' },
  { key: 'code', label: 'Code', align: 'center' },
  { key: 'subjectNames', label: 'Subjects', slot: 'subjects' },
  { key: 'isActive', label: 'Status', align: 'center', slot: 'status' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

async function load() {
  const [t, s] = await Promise.all([api.get<any>('/admin/themes'), api.get<any>('/admin/subjects')])
  themes.value = t
  subjects.value = s.subjects
}

function resetForm() {
  form.value = { id: 0, code: '', name: '', tagline: '', colorPrimary: '#6c8cff', subjectIds: [] }
  editing.value = false
  error.value = ''
  message.value = ''
}

function editTheme(t: ThemeRow) {
  form.value = {
    id: t.id,
    code: t.code,
    name: t.name,
    tagline: t.tagline ?? '',
    colorPrimary: t.colorPrimary,
    subjectIds: [...t.subjectIds]
  }
  editing.value = true
  message.value = ''
}

function toggleSubject(id: number) {
  const i = form.value.subjectIds.indexOf(id)
  if (i >= 0) form.value.subjectIds.splice(i, 1)
  else form.value.subjectIds.push(id)
}

async function saveTheme() {
  message.value = ''
  error.value = ''
  if (!form.value.code.trim() || !form.value.name.trim()) {
    error.value = 'Theme code and name are required'
    return
  }
  try {
    if (editing.value) {
      await api.put(`/admin/themes/${form.value.id}`, {
        code: form.value.code,
        name: form.value.name,
        tagline: form.value.tagline,
        colorPrimary: form.value.colorPrimary,
        subjectIds: form.value.subjectIds
      })
      message.value = 'Themes diperbarui'
    } else {
      await api.post('/admin/themes', {
        code: form.value.code,
        name: form.value.name,
        tagline: form.value.tagline,
        colorPrimary: form.value.colorPrimary,
        subjectIds: form.value.subjectIds
      })
      message.value = 'Themes ditambahkan'
    }
    resetForm()
    await load()
  } catch (e) {
    error.value = (e as Error).message
  }
}

function removeTheme(t: ThemeRow) {
  openModal(AppConfirmModal, {
    title: 'Delete Theme',
    message: `Delete theme "${t.name}"? This action cannot be undone.`,
    confirmText: 'Delete',
    danger: true,
    props: {
      onConfirm: async () => {
        error.value = ''
        try {
          await api.delete(`/admin/themes/${t.id}`)
          await load()
        } catch (e) {
          error.value = (e as Error).message
        }
      }
    }
  })
}

onMounted(load)
</script>

<template>
  <div>
    <AppHero
      title="Themes"
      :subtitle="`Quiz themes for subjects (${themes.length})`"
      icon="palette"
    />

    <div class="card" style="margin-bottom: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 10px">
        {{ editing ? `Edit Themes: ${form.name}` : 'Buat Themes Baru' }}
      </h3>
      <div style="display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))">
        <div>
          <label class="muted" style="font-size: 0.78rem">Code (e.g. MTK)</label>
          <input v-model="form.code" placeholder="MTK" />
        </div>
        <div>
          <label class="muted" style="font-size: 0.78rem">Name Themes (mis. Perhitungan)</label>
          <input v-model="form.name" placeholder="Perhitungan" />
        </div>
        <div>
          <label class="muted" style="font-size: 0.78rem">Tagline</label>
          <input v-model="form.tagline" placeholder="Ayo hitung cepat!" />
        </div>
        <div>
          <label class="muted" style="font-size: 0.78rem">Primary Color</label>
          <input v-model="form.colorPrimary" type="color" style="height: 42px; padding: 4px" />
        </div>
      </div>

      <label class="muted" style="font-size: 0.78rem; display: block; margin-top: 12px">Subjects terkait</label>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px">
        <AppButton
          v-for="s in subjects"
          :key="s.id"
          size="sm"
          :variant="form.subjectIds.includes(s.id) ? 'primary' : 'ghost'"
          @click="toggleSubject(s.id)"
        >
          <AppIcon v-if="form.subjectIds.includes(s.id)" name="check" :size="14" />
          {{ s.name }}
        </AppButton>
      </div>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="message" class="muted" style="margin-top: 8px">{{ message }}</p>
      <div style="display: flex; gap: 8px; margin-top: 12px">
        <AppButton variant="primary" @click="saveTheme">
          <AppIcon name="check" :size="16" /> {{ editing ? 'Save Changes' : 'Add Themes' }}
        </AppButton>
        <AppButton v-if="editing" @click="resetForm">Cancel</AppButton>
      </div>
    </div>

    <AppTable :columns="columns" :rows="themes">
      <template #name="{ row }">
        <div style="display: flex; align-items: center; gap: 10px">
          <span
            style="width: 22px; height: 22px; border-radius: 7px; display: inline-block; border: 1px solid var(--border)"
            :style="{ background: row.colorPrimary }"
          ></span>
          <b>{{ row.name }}</b>
        </div>
      </template>
      <template #subjects="{ row }">
        <span v-if="row.subjectNames?.length" class="muted">{{ row.subjectNames.join(', ') }}</span>
        <span v-else class="muted">—</span>
      </template>
      <template #status="{ value }">
        <AppBadge :variant="value ? 'completed' : 'locked'">{{ value ? 'Active' : 'Inactive' }}</AppBadge>
      </template>
      <template #actions="{ row }">
        <div style="display: flex; gap: 8px; justify-content: flex-end">
          <AppButton size="sm" @click="editTheme(row)"><AppIcon name="pencil" :size="14" /> Edit</AppButton>
          <AppButton size="sm" variant="danger" @click="removeTheme(row)"><AppIcon name="trash" :size="14" /> Delete</AppButton>
        </div>
      </template>
    </AppTable>
  </div>
</template>
