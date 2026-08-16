<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentStore } from '../../stores/student'
import { api } from '../../services/api'
import { toast } from '../../stores/toast'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'

const store = useStudentStore()
const router = useRouter()

const nickname = ref(store.student?.nickname || '')
const loading = ref(false)
const charCount = computed(() => [...nickname.value].length)

async function save() {
  loading.value = true
  try {
    const data = await api.put<{ nickname: string | null }>('/student/profile/nickname', {
      nickname: nickname.value
    })
    if (store.student) {
      store.student = { ...store.student, nickname: data.nickname }
      localStorage.setItem('dequis_student', JSON.stringify(store.student))
    }
    toast.success('Nickname saved', 'Your display name has been updated')
  } catch (e) {
    toast.error('Failed', (e as Error).message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container" style="max-width: 640px">
    <!-- Profile Header -->
    <AppHero
      :title="store.student?.name || 'Profile'"
      :subtitle="`${store.student?.nisn || ''} · ${store.student?.className || ''}`.trim()"
      icon="user"
    />

    <!-- Nickname Card -->
    <div class="card">
      <div class="section-title">Nickname</div>
      <p class="muted" style="font-size: 0.82rem; margin-bottom: 14px">
        This name shows on student pages (home & ranking). Admin and teachers see the real name. Emoji allowed.
      </p>

      <label class="field-label">Real Name</label>
      <div class="name-box">
        {{ store.student?.name }}
        <span class="chip available" style="margin-left: 8px">{{ store.student?.className }}</span>
      </div>

      <label class="field-label" style="margin-top: 14px; display: flex; align-items: center; gap: 6px">
        Nickname <span class="char-counter-inline">{{ charCount }}/30</span>
      </label>
      <input
        v-model="nickname"
        placeholder="Leave empty for real name, emoji allowed"
        style="margin-top: 6px"
      />

      <div class="form-actions">
        <AppButton variant="ghost" @click="router.push('/home')">
          <AppIcon name="arrow-left" :size="16" /> Back
        </AppButton>
        <AppButton variant="primary" :loading="loading" @click="save">
          <AppIcon name="check" :size="16" /> Save
        </AppButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.section-title { font-size: 0.95rem; margin-bottom: 4px; }
.field-label { font-size: 0.8rem; color: var(--muted); display: block; margin-bottom: 4px; }
.char-counter {
  font-size: 0.72rem;
  color: var(--muted);
  margin-top: 4px;
}
.char-counter-inline {
  font-size: 0.72rem;
  color: var(--muted);
  font-weight: 400;
}
.name-box {
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  margin-top: 6px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}
.form-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
</style>
