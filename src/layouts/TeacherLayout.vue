<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ThemeToggle from '../components/ThemeToggle.vue'
import AppIcon from '../components/AppIcon.vue'
import AppButton from '../components/AppButton.vue'
import AppBadge from '../components/AppBadge.vue'
import NotificationsDropdown from '../components/NotificationsDropdown.vue'
import AppConfirmModal from '../components/AppConfirmModal.vue'
import AppFooter from '../components/AppFooter.vue'
import { openModal } from '../stores/modal'
import { setToken } from '../services/api'

interface TeacherUser { id: number; email: string; name: string; role: string }

const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)
const profileOpen = ref(false)
const profileRef = ref<HTMLElement | null>(null)

function onDocClick(e: MouseEvent) {
  if (profileRef.value && !profileRef.value.contains(e.target as Node)) {
    profileOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

const teacher = ref<TeacherUser | null>(null)
try {
  teacher.value = JSON.parse(localStorage.getItem('dequis_teacher') || 'null')
} catch {
  teacher.value = null
}

const menu = computed(() => [
  { to: '/teacher', label: 'Dashboard', icon: 'chart' },
  { to: '/teacher/students', label: 'Students', icon: 'users' },
  { to: '/teacher/classes', label: 'Class', icon: 'school' },
  { to: '/teacher/subjects', label: 'Subjects', icon: 'book' },
  { to: '/teacher/themes', label: 'Themes', icon: 'palette' },
  { to: '/teacher/quizzes', label: 'Quizzes', icon: 'box' },
  { to: '/teacher/results', label: 'Results', icon: 'list' },
  { to: '/teacher/analytics', label: 'Analytics', icon: 'chart' },
  { to: '/teacher/question-bank', label: 'Question Bank', icon: 'book' },
  { to: '/teacher/audit-logs', label: 'Audit Log', icon: 'list' },
  { to: '/teacher/badges', label: 'Badges', icon: 'award' },
  { to: '/teacher/account', label: 'Account', icon: 'user' }
])

const pageTitle = computed(() => menu.value.find((m) => route.path === m.to)?.label || 'Dashboard')

function logout() {
  setToken(null, 'teacher')
  localStorage.removeItem('dequis_teacher')
  router.push('/login')
}

function confirmLogout() {
  profileOpen.value = false
  openModal(AppConfirmModal, {
    title: 'Logout',
    message: 'Are you sure you want to leave the teacher panel?',
    confirmText: 'Logout',
    danger: true,
    props: { onConfirm: logout }
  })
}
</script>

<template>
  <div class="guru-shell">
    <div v-if="sidebarOpen" class="backdrop" @click="sidebarOpen = false"></div>

    <aside class="guru-sidebar" :class="{ open: sidebarOpen }">
      <RouterLink to="/teacher" class="side-brand" aria-label="Dashboard" @click="sidebarOpen = false">
        <AppIcon name="brain" :size="20" /> deQuis <span class="accent">Teachers</span>
      </RouterLink>

      <nav class="side-menu">
        <RouterLink
          v-for="m in menu"
          :key="m.to"
          :to="m.to"
          class="side-link"
          @click="sidebarOpen = false"
        >
          <AppIcon :name="m.icon as any" :size="18" />
          <span>{{ m.label }}</span>
        </RouterLink>
      </nav>

      <div class="side-foot">
        <div style="display: flex; flex-direction: column; gap: 4px; width: 100%">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
            <div class="muted" style="font-size: 0.8rem">{{ teacher?.name }}</div>
            <AppBadge variant="available">Teachers</AppBadge>
          </div>
          <AppButton size="sm" variant="danger" block @click="confirmLogout">
            <AppIcon name="logout" :size="16" /> Logout
          </AppButton>
        </div>
      </div>
    </aside>

    <div class="guru-main">
      <header class="guru-header">
        <button class="hamburger" @click="sidebarOpen = true">
          <AppIcon name="list" :size="20" />
        </button>
        <h1>{{ pageTitle }}</h1>
        <div class="header-actions">
          <ThemeToggle />
          <NotificationsDropdown />
          <div class="profile" ref="profileRef">
            <button class="profile-btn" @click="profileOpen = !profileOpen">
              <span class="avatar"><AppIcon name="user" :size="18" /></span>
              <span class="profile-name">{{ teacher?.name?.split(' ')[0] }}</span>
              <AppIcon name="arrow-right" :size="14" style="transform: rotate(90deg)" />
            </button>
            <div v-if="profileOpen" class="profile-menu">
              <div class="profile-menu-head">
                <div class="muted" style="font-size: 0.9rem; font-weight: 700">{{ teacher?.name }}</div>
                <div class="muted" style="font-size: 0.78rem">{{ teacher?.email }}</div>
                <AppBadge variant="available" style="margin-top: 6px">Teachers</AppBadge>
              </div>
              <RouterLink to="/teacher/account" class="profile-item" @click="profileOpen = false">
                <AppIcon name="user" :size="16" /> Account
              </RouterLink>
              <button class="profile-item danger" @click="confirmLogout">
                <AppIcon name="logout" :size="16" /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="guru-content">
        <RouterView />
      </main>

      <AppFooter />
    </div>
  </div>
</template>

<style scoped>
.guru-shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }

.guru-sidebar {
  background: var(--card);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
}

.side-brand { padding: 20px 18px; font-weight: 800; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 6px; text-decoration: none; color: var(--text); }
.side-brand > svg { color: var(--primary); }
.side-brand .accent {
  background: linear-gradient(90deg, var(--primary), var(--primary2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.side-menu {
  flex: 1;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
}

.side-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 10px;
  color: var(--muted);
  text-decoration: none;
  font-weight: 600;
  transition: background 0.12s ease, color 0.12s ease;
}
.side-link:hover { background: var(--hover); color: var(--text); }
.side-link.router-link-exact-active { background: var(--selected); color: var(--primary); }

.side-foot { padding: 14px 18px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 8px; }

.guru-main { display: flex; flex-direction: column; min-height: 100vh; }

.guru-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--nav-bg);
  backdrop-filter: blur(6px);
  position: sticky;
  top: 0;
  z-index: 20;
}
.guru-header h1 { font-size: 1.15rem; flex: 1; }
.header-actions { display: flex; align-items: center; gap: 10px; }
.hamburger { display: none; }
.hamburger svg { display: block; }

.profile { display: inline-flex; }
.profile-btn { display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px; }
.avatar {
  width: 30px; height: 30px; border-radius: 9px;
  display: grid; place-items: center;
  background: var(--input-bg); border: 1px solid var(--border);
  color: var(--primary);
}
.profile-name { font-weight: 600; font-size: 0.9rem; }

.profile-menu {
  position: absolute;
  right: 24px;
  top: 100%;
  min-width: 220px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 8px;
  z-index: 40;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.4);
}
.profile-menu-head { padding: 8px 10px 12px; border-bottom: 1px solid var(--border); margin-bottom: 6px; }
.profile-item {
  display: flex; align-items: center; gap: 10px;
  width: 100%; text-align: left; padding: 10px;
  border-radius: 8px; border: none; background: transparent;
  color: var(--text); text-decoration: none; font-weight: 600;
}
.profile-item:hover { background: var(--hover); }
.profile-item.danger { color: var(--danger); }

.guru-content { flex: 1; padding: 24px; }

.backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 30; }

@media (max-width: 600px) { .profile-name { display: none; } }

@media (max-width: 760px) {
  .guru-shell { grid-template-columns: 1fr; }
  .guru-sidebar {
    position: fixed; left: 0; top: 0; z-index: 40;
    transform: translateX(-100%); transition: transform 0.2s ease;
    width: 240px; box-shadow: 0 0 30px rgba(0, 0, 0, 0.4);
  }
  .guru-sidebar.open { transform: translateX(0); }
  .hamburger { display: grid; place-items: center; }
  .guru-header { padding: 10px 14px; }
  .guru-content { padding: 14px; }
  .profile-menu { right: 14px; }
  .notif-menu { right: 14px; }
}

@media (max-width: 480px) { .guru-header h1 { font-size: 1rem; } }
</style>
