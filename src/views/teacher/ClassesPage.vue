<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { openModal } from '../../stores/modal'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'
import AppTable, { type AppColumn, type AppFilter } from '../../components/AppTable.vue'
import AppModal from '../../components/AppModal.vue'
import AppConfirmModal from '../../components/AppConfirmModal.vue'
import { toast } from '../../stores/toast'

interface ClassRow {
  id: number
  name: string
  academicYear: string
  studentCount: number
  pin: string | null
}

const classes = ref<ClassRow[]>([])
const newName = ref('')
const newYear = ref('')
const newPin = ref('')
const error = ref('')
const message = ref('')
const deleting = ref(false)
const view = ref<'list' | 'grid'>('list')

const showEdit = ref(false)
const editId = ref(0)
const editForm = ref({ name: '', academicYear: '', pin: '' })

const columns: AppColumn[] = [
  { key: 'name', label: 'Class' },
  { key: 'academicYear', label: 'Academic Year' },
  { key: 'pin', label: 'PIN', align: 'center' },
  { key: 'studentCount', label: 'Students Count', align: 'center' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

const filters: AppFilter[] = [
  {
    key: 'academicYear',
    label: 'Academic Year',
    options: []
  }
]

async function load() {
  try {
    const data = await api.get<any>('/admin/classes')
    classes.value = data.classes
    const years = [...new Set(data.classes.map((c) => c.academicYear).filter(Boolean))]
    const yearFilter = filters.find((f) => f.key === 'academicYear')
    if (yearFilter) {
      yearFilter.options = years.map((y) => ({ value: y, label: y }))
    }
  } catch (e) {
    error.value = (e as Error).message
  }
}

async function addClass() {
  message.value = ''
  error.value = ''
  if (!newName.value.trim() || !newYear.value.trim()) {
    error.value = 'Class name and academic year are required'
    return
  }
  try {
    await api.post('/admin/classes', {
      name: newName.value.trim(),
      academicYear: newYear.value.trim(),
      pin: newPin.value.trim() || null
    })
    newName.value = ''
    newYear.value = ''
    newPin.value = ''
    message.value = 'Class ditambahkan'
    await load()
  } catch (e) {
    error.value = (e as Error).message
  }
}

function openEdit(row: ClassRow) {
  editId.value = row.id
  editForm.value = { name: row.name, academicYear: row.academicYear, pin: row.pin || '' }
  showEdit.value = true
}

async function saveEdit() {
  try {
    await api.put(`/admin/classes/${editId.value}`, {
      name: editForm.value.name,
      academicYear: editForm.value.academicYear,
      pin: editForm.value.pin.trim() || null
    })
    toast.success('Class diperbarui')
    showEdit.value = false
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

function removeClass(row: ClassRow) {
  openModal(AppConfirmModal, {
    title: 'Delete Class',
    message: `Delete class "${row.name}"? This action cannot be undone.`,
    confirmText: 'Delete',
    danger: true,
    props: {
      onConfirm: async () => {
        deleting.value = true
        message.value = ''
        error.value = ''
        try {
          await api.delete(`/admin/classes/${row.id}`)
          message.value = `Class ${row.name} dihapus`
          await load()
        } catch (e) {
          error.value = (e as Error).message
        } finally {
          deleting.value = false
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
      title="Class"
      :subtitle="`Manage available classes (${classes.length})`"
      icon="school"
    />

    <div class="card" style="margin-bottom: 14px">
      <h3 style="font-size: 0.95rem; margin-bottom: 10px">Add Class</h3>
      <div style="display: flex; gap: 8px; flex-wrap: wrap">
        <input v-model="newName" placeholder="Class name, e.g. XII RPL 3" style="flex: 1; min-width: 180px" />
        <input v-model="newYear" placeholder="Academic year, e.g. 2026/2027" style="flex: 1; min-width: 160px" />
        <input v-model="newPin" placeholder="PIN (optional)" style="width: 120px" />
        <AppButton variant="primary" @click="addClass"><AppIcon name="check" :size="16" /> Add</AppButton>
      </div>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="message" class="muted" style="margin-top: 8px">{{ message }}</p>
    </div>

    <AppTable
      :columns="columns"
      :rows="classes"
      :filters="filters"
      :search-keys="['name', 'academicYear']"
      search-placeholder="Search class name or academic year..."
      show-toggle
      v-model:view="view"
    >
      <template #pin="{ value }">
        <span v-if="value" class="muted">{{ value }}</span>
        <span v-else class="muted">—</span>
      </template>
      <template #actions="{ row }">
        <div style="display: flex; gap: 8px; justify-content: flex-end">
          <AppButton size="sm" @click="openEdit(row)"><AppIcon name="pencil" :size="14" /> Edit</AppButton>
            <AppButton size="sm" variant="danger" :disabled="deleting" @click="removeClass(row)">
              <AppIcon name="trash" :size="14" /> Delete
          </AppButton>
        </div>
      </template>
    </AppTable>

    <AppModal v-model:open="showEdit" title="Edit Class" width="440px" @close="showEdit = false">
      <div style="display: grid; gap: 10px">
        <input v-model="editForm.name" placeholder="Class name" />
        <input v-model="editForm.academicYear" placeholder="Academic year" />
        <input v-model="editForm.pin" placeholder="PIN (opsional, kosongkan untuk hapus)" />
        <p class="muted" style="font-size: 0.78rem">PIN is used at student login (extra verification).</p>
      </div>
      <template #footer>
        <AppButton variant="ghost" @click="showEdit = false">Cancel</AppButton>
        <AppButton variant="primary" @click="saveEdit">Save</AppButton>
      </template>
    </AppModal>
  </div>
</template>
