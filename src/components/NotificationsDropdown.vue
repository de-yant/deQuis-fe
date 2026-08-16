<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { api } from '../services/api'
import AppIcon from './AppIcon.vue'
import AppButton from './AppButton.vue'

interface Notification {
  id: number
  message: string
  type: string
  read: boolean
  createdAt: string
}

const open = ref(false)
const list = ref<Notification[]>([])
const unread = ref(0)
const rootRef = ref<HTMLElement | null>(null)

function onDocClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    open.value = false
  }
}

function timeLabel(iso: string) {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  return `${Math.floor(hr / 24)}d ago`
}

async function load() {
  const data = await api.get<{ notifications: Notification[]; unread: number }>('/admin/notifications')
  list.value = data.notifications
  unread.value = data.unread
}

function toggle() {
  open.value = !open.value
  if (open.value) load().catch(() => {})
}

async function markAllRead() {
  await api.put('/admin/notifications/read-all', {})
  unread.value = 0
  list.value = list.value.map((n) => ({ ...n, read: true }))
}

async function markRead(n: Notification) {
  if (n.read) return
  await api.put(`/admin/notifications/${n.id}/read`, {})
  n.read = true
  unread.value = Math.max(0, unread.value - 1)
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  load().catch(() => {})
  const t = setInterval(() => load().catch(() => {}), 30000)
  onBeforeUnmount(() => {
    clearInterval(t)
    document.removeEventListener('click', onDocClick)
  })
})
</script>

<template>
  <div class="notif" ref="rootRef">
    <button class="notif-btn" title="Notifications" @click="toggle">
      <AppIcon name="bell" :size="20" />
      <span v-if="unread > 0" class="notif-badge">{{ unread > 9 ? '9+' : unread }}</span>
    </button>

    <div v-if="open" class="notif-menu">
      <div class="notif-head">
        <b>Notifications</b>
        <AppButton v-if="unread > 0" size="sm" variant="ghost" @click="markAllRead">Mark all as read</AppButton>
      </div>
      <div class="notif-list">
        <div
          v-for="n in list"
          :key="n.id"
          class="notif-item"
          :class="{ unread: !n.read }"
          @click="markRead(n)"
        >
          <div class="notif-dot" :class="{ active: !n.read }"></div>
          <div>
            <div style="font-size: 0.85rem">{{ n.message }}</div>
            <div class="muted" style="font-size: 0.72rem">{{ timeLabel(n.createdAt) }}</div>
          </div>
        </div>
        <div v-if="!list.length" class="muted" style="text-align: center; padding: 18px">No notifications</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notif { display: inline-flex; }
.notif-btn {
  position: relative;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  padding: 0;
  border-radius: 10px;
}
.notif-btn svg { display: block; }
.notif-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--danger);
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  display: grid;
  place-items: center;
}

.notif-menu {
  position: absolute;
  right: 24px;
  top: 100%;
  width: 340px;
  max-width: calc(100vw - 48px);
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  z-index: 40;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}
.notif-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}
.notif-list { max-height: 320px; overflow-y: auto; }
.notif-item {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  cursor: ptster;
}
.notif-item:hover { background: var(--hover); }
.notif-item.unread { background: var(--selected); }
.notif-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  background: transparent;
  flex-shrink: 0;
}
.notif-dot.active { background: var(--primary); }
</style>
