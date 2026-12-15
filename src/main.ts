import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import App from './App.vue'
import DashboardTesteur from './bao-dashboard/src/DashboardTesteur.vue'

const routeDashboard = location.pathname.replace(/\/+$/, '') === '/dashboard'

if (routeDashboard) {
  createApp(DashboardTesteur).mount('#app')
} else {
  createApp(App).use(PrimeVue, {
    theme: { preset: Aura },
    license: import.meta.env.VITE_PRIMEVUE_LICENSE,
  }).mount('#app')

  if (new URLSearchParams(location.search).get('testeur') === '1') {
    const racineTesteur = document.createElement('div')
    racineTesteur.id = 'bao-testeur'
    document.body.appendChild(racineTesteur)
    createApp(DashboardTesteur).mount(racineTesteur)
  }
}
