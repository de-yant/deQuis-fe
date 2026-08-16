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
    toast.error('Failed menyimpan', (e as Error).message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container" style="max-width: 620px">
    <AppHero
      title="Student Profile"
      subtitle="Set a nickname for the student display"
      icon="user"
    />

    <div class="card">
      <h3 style="font-size: 0.95rem; margin-bottom: 4px">Nickname</h3>
      <p class="muted" style="font-size: 0.82rem; margin-bottom: 14px">
        This name shows on student pages (home & ranking). Admin and teachers still see the real name.
        Emoji diperbolehkan.
      </p>

      <label class="muted" style="font-size: 0.8rem">Real Name</label>
      <div class="name-box">{{ store.student?.name }} <span class="muted">({{ store.student?.className }})</span></div>

      <label class="muted" style="font-size: 0.8rem; display: block; margin-top: 14px">Name Samaran</label>
      <input
        v-model="nickname"
        placeholder="Leave empty to use your real name, emoji boleh"
        style="margin-top: 6px"
      />
      <p class="muted" style="font-size: 0.72rem; margin-top: 4px">{{ charCount }}/30 karakter.</p>

      <AppButton variant="primary" :loading="loading" style="margin-top: 14px" @click="save">
        <AppIcon name="check" :size="16" /> Save
      </AppButton>
    </div>

    <AppButton variant="ghost" style="margin-top: 14px" @click="router.push('/home')">
      <AppIcon name="arrow-left" :size="16" /> Back to Home
    </AppButton>
  </div>
</template>

<style scoped>
.name-box {
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  margin-top: 6px;
  font-weight: 600;
}
</style>
