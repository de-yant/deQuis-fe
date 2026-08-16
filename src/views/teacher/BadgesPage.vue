<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import { toast } from '../../stores/toast'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon, { type IconName } from '../../components/AppIcon.vue'
import AppTable, { type AppColumn } from '../../components/AppTable.vue'
import AppModal from '../../components/AppModal.vue'

const isAdmin = ref(false)

try {
  const t = JSON.parse(localStorage.getItem('dequis_teacher') || 'null')
  isAdmin.value = t?.role === 'SUPER_ADMIN'
} catch {
  isAdmin.value = false
}

const tiers = ['Easy', 'Medium', 'Hard', 'Very Hard', 'Super Hard']

const items = ref<any[]>([])
const error = ref('')
const showForm = ref(false)
const editingId = ref(0)
const form = ref({ code: '', name: '', description: '', icon: 'award', tier: 'Easy' })

const columns: AppColumn[] = [
  { key: 'name', label: 'Badge', slot: 'name' },
  { key: 'code', label: 'Code' },
  { key: 'tier', label: 'Tier', slot: 'tier' },
  { key: 'earnedCount', label: 'Earned', align: 'center' },
  { key: 'actions', label: '', align: 'right', slot: 'actions' }
]

async function load() {
  try {
    const data = await api.get<any>('/admin/badges')
    items.value = data.badges
  } catch (e) {
    error.value = (e as Error).message
  }
}

function openAdd() {
  editingId.value = 0
  form.value = { code: '', name: '', description: '', icon: 'award', tier: 'Easy' }
  showForm.value = true
}

function openEdit(b: any) {
  editingId.value = b.id
  form.value = { code: b.code, name: b.name, description: b.description || '', icon: b.icon, tier: b.tier }
  showForm.value = true
}

async function save() {
  try {
    if (editingId.value) {
      await api.put(`/admin/badges/${editingId.value}`, form.value)
      toast.success('Badge updated')
    } else {
      await api.post('/admin/badges', form.value)
      toast.success('Badge created')
    }
    showForm.value = false
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

async function remove(b: any) {
  if (!confirm('Delete this badge?')) return
  try {
    await api.delete(`/admin/badges/${b.id}`)
    toast.success('Badge deleted')
    await load()
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AppHero title="Badges" subtitle="Manage achievement awards" icon="award" />
    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="isAdmin" style="display: flex; gap: 10px; margin-bottom: 14px">
      <AppButton variant="primary" @click="openAdd"><AppIcon name="check" :size="16" /> Add Badge</AppButton>
    </div>

    <AppTable :columns="columns" :rows="items">
      <template #name="{ row }">
        <div style="display: flex; align-items: center; gap: 10px">
          <span style="color: var(--warning)"><AppIcon :name="row.icon as IconName" :size="18" /></span>
          <div>
            <div style="font-weight: 700">{{ row.name }}</div>
            <div class="muted" style="font-size: 0.75rem">{{ row.description }}</div>
          </div>
        </div>
      </template>
      <template #tier="{ value }">
        <span class="chip" :class="value === 'Easy' ? 'completed' : value === 'Medium' ? 'available' : value === 'Hard' ? 'in_progress' : 'expired'">{{ value }}</span>
      </template>
      <template #actions="{ row }">
        <div v-if="isAdmin" style="display: flex; gap: 8px; justify-content: flex-end">
          <AppButton size="sm" @click="openEdit(row)"><AppIcon name="pencil" :size="14" /> Edit</AppButton>
          <AppButton size="sm" variant="danger" @click="remove(row)"><AppIcon name="trash" :size="14" /> Delete</AppButton>
        </div>
      </template>
    </AppTable>

    <AppModal v-model:open="showForm" :title="editingId ? 'Edit Badge' : 'Add Badge'" width="460px" @close="showForm = false">
      <div style="display: grid; gap: 10px">
        <input v-model="form.code" placeholder="Code (e.g. quiz_5)" />
        <input v-model="form.name" placeholder="Name" />
        <input v-model="form.description" placeholder="Description" />
        <div style="display: flex; gap: 10px">
          <select v-model="form.icon" style="flex: 1">
            <option value="award">award</option>
            <option value="play">play</option>
            <option value="trophy">trophy</option>
            <option value="bolt">bolt</option>
            <option value="check">check</option>
            <option value="book">book</option>
            <option value="globe">globe</option>
            <option value="target">target</option>
            <option value="layers">layers</option>
            <option value="gem">gem</option>
            <option value="diamond">diamond</option>
            <option value="rocket">rocket</option>
            <option value="cpu">cpu</option>
            <option value="flame">flame</option>
            <option value="crown">crown</option>
            <option value="shield">shield</option>
            <option value="star">star</option>
            <option value="mountain">mountain</option>
            <option value="medal">medal</option>
          </select>
          <select v-model="form.tier" style="width: 140px">
            <option v-for="t in tiers" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>
      </div>
      <template #footer>
        <AppButton variant="ghost" @click="showForm = false">Cancel</AppButton>
        <AppButton variant="primary" @click="save">Save</AppButton>
      </template>
    </AppModal>
  </div>
</template>
