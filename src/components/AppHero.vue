<script setup lang="ts">
import AppIcon, { type IconName } from './AppIcon.vue'

withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    icon?: IconName
    badge?: string
  }>(),
  { subtitle: '', icon: undefined, badge: '' }
)
</script>

<template>
  <section class="hero">
    <div v-if="icon || $slots.icon" class="hero-icon">
      <slot name="icon">
        <AppIcon :name="icon" :size="24" />
      </slot>
    </div>

    <div class="hero-text">
      <h1>{{ title }}</h1>
      <p v-if="subtitle" class="hero-subtitle">{{ subtitle }}</p>
      <span v-if="badge" class="chip available hero-badge">{{ badge }}</span>
      <div v-if="$slots.default" class="hero-actions">
        <slot />
      </div>
    </div>

    <div v-if="$slots.right" class="hero-right">
      <slot name="right" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 26px 26px;
  border-radius: 20px;
  border: 1px solid var(--border);
  background: var(--card);
  overflow: hidden;
  margin-bottom: 22px;
  transition: box-shadow 0.2s ease;
}
.hero:hover { box-shadow: 0 14px 40px rgba(0, 0, 0, 0.15); }

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 24px;
  right: 24px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary), var(--primary2), transparent);
  opacity: 0.7;
}

.hero-icon {
  position: relative;
  z-index: 1;
  width: 60px;
  height: 60px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--primary), var(--primary2));
  color: #fff;
  box-shadow:
    0 12px 28px rgba(108, 140, 255, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    inset 0 -2px 6px rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}
.hero-icon svg { filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2)); }
.hero:hover .hero-icon { transform: scale(1.05) rotate(-2deg); }

.hero-text {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 200px;
}

.hero h1 {
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.3px;
  margin-bottom: 5px;
  line-height: 1.2;
}

.hero-subtitle {
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.45;
}

.hero-badge { margin-top: 10px; }

.hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}

.hero-right {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .hero {
    padding: 12px 14px;
    gap: 12px;
    border-radius: 14px;
    margin-bottom: 10px;
  }
  .hero-icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
  }
  .hero-icon :deep(svg) { width: 20px; height: 20px; }
  .hero h1 { font-size: 1rem; margin-bottom: 3px; }
  .hero-subtitle { font-size: 0.78rem; }
  .hero-badge { margin-top: 6px; }
  .hero-actions { margin-top: 10px; }
}
</style>
