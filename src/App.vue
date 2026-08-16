<script setup lang="ts">
import { onErrorCaptured } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GlobalModalHost from './components/GlobalModalHost.vue'
import GlobalToastHost from './components/GlobalToastHost.vue'

const route = useRoute()
const router = useRouter()

onErrorCaptured((err) => {
  console.error('[deQuis] Vue error:', err)
  if (route.name !== 'error') {
    router.push('/error/500')
  }
  return false
})
</script>

<template>
  <RouterView />

  <GlobalModalHost />
  <GlobalToastHost />
</template>
