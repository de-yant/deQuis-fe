<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../services/api'
import AppHero from '../../components/AppHero.vue'
import AppButton from '../../components/AppButton.vue'
import AppIcon from '../../components/AppIcon.vue'

const settings = ref<Record<string, string>>({})
const loading = ref(true)
const error = ref('')
const message = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.get<{ settings: Record<string, string> }>('/admin/settings')
    settings.value = data.settings
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function save() {
  message.value = ''
  try {
    await api.put('/admin/settings', { settings: settings.value })
    message.value = 'Settings disimpan'
  } catch (e) {
    message.value = (e as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div style="max-width: 640px">
    <AppHero title="Settings" subtitle="Konfigurasi aplikasi deQuis" icon="settings" />
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading pengaturan...</p>

    <form v-else @submit.prevent="save">
      <div class="card" style="margin-bottom: 14px">
        <h3 style="font-size: 0.95rem; margin-bottom: 12px">Identity</h3>
        <label class="muted" style="font-size: 0.8rem">Name Aplikasi</label>
        <input v-model="settings['app_name']" style="margin-bottom: 12px" />
        <label class="muted" style="font-size: 0.8rem">Tagline</label>
        <input v-model="settings['tagline']" />
      </div>

      <div class="card" style="margin-bottom: 14px">
        <h3 style="font-size: 0.95rem; margin-bottom: 12px">Aturan Quizzes</h3>
        <label class="muted" style="font-size: 0.8rem">Retake Policy (retake finished quizzes)</label>
        <select v-model="settings['retake_policy']" style="margin-bottom: 12px">
          <option value="OFF">OFF — tidak bisa mengulang</option>
          <option value="ON">ON — boleh mengulang</option>
        </select>

        <label class="muted" style="font-size: 0.8rem">Sequential quiz unlock</label>
        <select v-model="settings['sequential_unlock']" style="margin-bottom: 12px">
          <option value="true">Yes - next quiz unlocks after previous is done</option>
          <option value="false">No - all quizzes open</option>
        </select>

        <label class="muted" style="font-size: 0.8rem">Randomize question order</label>
        <select v-model="settings['randomize_questions']" style="margin-bottom: 12px">
          <option value="true">Yes - shuffle questions per attempt</option>
          <option value="false">No - keep order</option>
        </select>

        <label class="muted" style="font-size: 0.8rem">Ranking tie-break</label>
        <select v-model="settings['tie_break']">
          <option value="points">Total points</option>
          <option value="first_submit">Earliest submission time</option>
        </select>
      </div>

      <p v-if="message" :class="message.startsWith('Settings') ? 'muted' : 'error'">{{ message }}</p>
      <AppButton type="submit" variant="primary">
        <AppIcon name="check" :size="16" /> Save Settings
      </AppButton>
    </form>
  </div>
</template>
