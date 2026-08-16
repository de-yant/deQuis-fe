<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppError from '../components/AppError.vue'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import { getErrorInfo, DEFAULT_ERROR } from '../utils/errors'

const route = useRoute()
const router = useRouter()

const code = computed(() => String(route.params.code ?? ''))
const info = computed(() => getErrorInfo(code.value))

function goHome() {
  const teacher = localStorage.getItem('dequis_teacher_token')
  const student = localStorage.getItem('dequis_token')
  if (teacher) {
    const parsed = JSON.parse(localStorage.getItem('dequis_teacher') || 'null')
    router.push(parsed?.role === 'SUPER_ADMIN' ? '/admin' : '/teacher')
  } else if (student) {
    router.push('/home')
  } else {
    router.push('/login')
  }
}

function reload() {
  window.location.reload()
}

const canReload = computed(() => code.value !== '404' && code.value !== '403')
</script>

<template>
  <div class="container">
    <AppError
      :code="info.code"
      :title="info.title"
      :message="info.message"
      :icon="info.icon"
      :retryable="false"
      :full="false"
    >
      <AppButton variant="primary" @click="goHome">
        <AppIcon name="home" :size="16" /> Go to Home
      </AppButton>
      <AppButton v-if="canReload" variant="ghost" @click="reload">
        <AppIcon name="play" :size="16" /> Reload
      </AppButton>
    </AppError>
  </div>
</template>
