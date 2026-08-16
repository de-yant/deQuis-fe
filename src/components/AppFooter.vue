<script setup lang="ts">
import AppIcon from './AppIcon.vue'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <div class="brand-line">
          <AppIcon name="brain" :size="14" />
          <span>deQuis</span>
        </div>
        <div class="footer-by">by <b>HaryantoLabs</b></div>
      </div>
      <div class="footer-tag">Quiz. Challenge. Rank.</div>
      <div class="footer-copy">© Copyright {{ year }}</div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  position: relative;
  padding: 12px 20px;
  border-top: 1px solid var(--border);
  background: linear-gradient(180deg, transparent 0%, var(--bg2) 100%);
}
.app-footer::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary), var(--primary2), var(--warning), var(--danger));
  opacity: 0.8;
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
}
.brand-line {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  font-size: 0.9rem;
  color: var(--text);
}
.brand-line > svg { color: var(--primary); }

.footer-by {
  font-size: 0.62rem;
  font-weight: 300;
  letter-spacing: 0.5px;
  margin-left: 0;
  background: linear-gradient(90deg, var(--primary), var(--primary2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.footer-by b {
  font-weight: 700;
  font-size: 0.74rem;
  background: inherit;
  -webkit-background-clip: text;
  background-clip: text;
}

.footer-tag {
  color: var(--muted);
  font-size: 0.7rem;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.footer-copy {
  color: var(--muted);
  font-size: 0.6rem;
  opacity: 0.7;
}
</style>
