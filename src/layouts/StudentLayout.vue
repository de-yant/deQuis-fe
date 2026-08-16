<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStudentStore } from '../stores/student'
import ThemeToggle from '../components/ThemeToggle.vue'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import AppConfirmModal from '../components/AppConfirmModal.vue'
import AppFooter from '../components/AppFooter.vue'
import { openModal } from '../stores/modal'

const store = useStudentStore()
const route = useRoute()
const router = useRouter()

const showNav = computed(() => route.name !== 'quiz')
const menuOpen = ref(false)
const navRef = ref<HTMLElement | null>(null)

watch(
  () => route.fullPath,
  () => (menuOpen.value = false)
)

function onDocClick(e: MouseEvent) {
  if (navRef.value && !navRef.value.contains(e.target as Node)) {
    menuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

function confirmLogout() {
  menuOpen.value = false
  openModal(AppConfirmModal, {
    title: 'Logout',
    message: 'Yakin ingin keluar dari aplikasi?',
    confirmText: 'Logout',
    danger: true,
    props: {
      onConfirm: () => {
        store.logout()
        router.push('/login')
      }
    }
  })
}
</script>

<template>
  <div class="student-layout">
    <nav v-if="showNav" class="navbar" ref="navRef">
      <RouterLink to="/home" class="brand-wrap" aria-label="Ke Home">
        <div class="brand-main"><AppIcon name="brain" :size="20" /> deQuis</div>
        <span class="brand-by">by <b>HaryantoLabs</b></span>
      </RouterLink>
      <div class="links desktop-links">
        <RouterLink to="/home">Home</RouterLink>
        <RouterLink to="/ranking">Ranking</RouterLink>
        <RouterLink to="/profile">Profile</RouterLink>
        <ThemeToggle />
        <AppButton size="sm" variant="ghost" @click="confirmLogout">
          <AppIcon name="logout" :size="16" /> Logout
        </AppButton>
      </div>
      <div class="mobile-right">
        <ThemeToggle />
        <button class="hamburger" aria-label="Menu" @click="menuOpen = !menuOpen">
          <AppIcon :name="menuOpen ? 'x' : 'menu'" :size="20" />
        </button>
      </div>

      <div v-if="menuOpen" class="mobile-menu">
        <RouterLink to="/home" class="mobile-link" @click="menuOpen = false">
          <AppIcon name="home" :size="18" /> Home
        </RouterLink>
        <RouterLink to="/ranking" class="mobile-link" @click="menuOpen = false">
          <AppIcon name="trophy" :size="18" /> Ranking
        </RouterLink>
        <RouterLink to="/profile" class="mobile-link" @click="menuOpen = false">
          <AppIcon name="user" :size="18" /> Profile
        </RouterLink>
        <div class="mobile-actions">
          <button class="mobile-link danger" @click="confirmLogout">
            <AppIcon name="logout" :size="18" /> Logout
          </button>
        </div>
      </div>
    </nav>

    <main class="student-main">
      <RouterView />
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.student-layout { display: flex; flex-direction: column; min-height: 100vh; }
.student-main { flex: 1; }

.brand-wrap {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
  text-decoration: none;
  color: var(--text);
}
.brand-wrap:hover .brand-main { color: var(--primary); }
.brand-wrap.router-link-exact-active { background: none; }
.brand-main {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: 0.5px;
}
.brand-main > svg { color: var(--primary); }
.brand-by {
  font-size: 0.6rem;
  font-weight: 300;
  letter-spacing: 0.5px;
  margin-left: 2px;
  white-space: nowrap;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.brand-by b {
  font-weight: 700;
  font-size: 0.7rem;
  background: inherit;
  -webkit-background-clip: text;
  background-clip: text;
}

.hamburger {
  display: none;
}
.mobile-right {
  display: none;
}

@media (max-width: 640px) {
  .desktop-links { display: none; }
  .mobile-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .mobile-right .theme-toggle,
  .mobile-right .hamburger {
    width: 34px;
    height: 34px;
    border-radius: 9px;
  }
  .hamburger {
    display: grid;
    place-items: center;
    padding: 0;
  }

  .mobile-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 14px;
    left: 14px;
    z-index: 50;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.3);
  }
  .mobile-menu a,
  .mobile-menu .mobile-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 8px;
    color: var(--text);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.85rem;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
  }
  .mobile-menu a:hover,
  .mobile-menu .mobile-link:hover { background: var(--hover); }
  .mobile-menu a.router-link-exact-active { color: var(--primary); background: var(--selected); }
  .mobile-link.danger { color: var(--danger); }

  .mobile-actions {
    padding: 8px 0 2px;
    border-top: 1px solid var(--border);
    margin-top: 4px;
  }
}
</style>
