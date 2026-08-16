<script setup lang="ts">
import AppModal from './AppModal.vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

interface StudentInfo {
  id: number
  nisn: string
  name: string
  className: string
}

const props = withDefaults(
  defineProps<{
    student: StudentInfo | null
    onConfirm: () => void
    onCancel: () => void
  }>(),
  { student: null }
)
</script>

<template>
  <AppModal :open="true" title="Confirmation Identity" width="420px" @close="$emit('close')">
    <div class="student-confirm">
      <div class="student-avatar">
        <AppIcon name="user" :size="48" />
      </div>
      <h2>{{ student?.name }}</h2>
      <div class="student-info">
        <div class="info-row">
          <span class="info-label">NISN</span>
          <span class="info-value">{{ student?.nisn }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Class</span>
          <span class="info-value">{{ student?.className }}</span>
        </div>
      </div>
      <p class="muted" style="margin-top: 16px; font-size: 0.85rem">
        Apakah data di atas sudah benar?
      </p>
    </div>

    <template #footer>
      <AppButton variant="ghost" @click="$emit('cancel')">Cancel</AppButton>
      <AppButton variant="primary" @click="$emit('confirm')">
        <AppIcon name="check" :size="16" /> Ya, Saya
      </AppButton>
    </template>
  </AppModal>
</template>

<style scoped>
.student-confirm { text-align: center; }
.student-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
  margin: 0 auto 16px;
}
.student-confirm h2 { margin: 0 0 16px; font-size: 1.25rem; }
.student-info { display: flex; flex-direction: column; gap: 10px; }
.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--input-bg);
  border-radius: 10px;
  font-size: 0.9rem;
}
.info-label { color: var(--muted); }
.info-value { font-weight: 700; }
</style>