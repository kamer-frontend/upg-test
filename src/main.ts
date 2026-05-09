import './assets/main.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { seedStoresIfEmpty } from './bootstrap/seed'
import router from './router'

import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useServiceStore } from '@/stores/service'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(router)

  await Promise.all([
    useSalesStore().hydrate(),
    useAssemblyStore().hydrate(),
    useServiceStore().hydrate(),
  ])
  await seedStoresIfEmpty()
  app.mount('#app')
}

void bootstrap()
