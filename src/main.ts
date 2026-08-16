import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)

app.config.errorHandler = (err, _instance, info) => {
  console.error('[deQuis] Vue error:', err, info)
}

window.addEventListener('unhandledrejection', (e) => {
  console.error('[deQuis] Unhandled rejection:', e.reason)
})

app.use(createPinia()).use(router).mount('#app')
