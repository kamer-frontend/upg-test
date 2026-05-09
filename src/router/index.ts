import { createRouter, createWebHistory } from 'vue-router'

const DashboardView = () => import('@/views/DashboardView.vue')
const SalesView = () => import('@/views/SalesView.vue')
const AssemblyView = () => import('@/views/AssemblyView.vue')
const ServiceView = () => import('@/views/ServiceView.vue')
const SearchView = () => import('@/views/SearchView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView, meta: { title: 'Dashboard' } },
    { path: '/sales', name: 'sales', component: SalesView, meta: { title: 'Sales' } },
    { path: '/assembly', name: 'assembly', component: AssemblyView, meta: { title: 'Assembly' } },
    { path: '/service', name: 'service', component: ServiceView, meta: { title: 'Service' } },
    { path: '/search', name: 'search', component: SearchView, meta: { title: 'Search & Tracking' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  const t = (to.meta.title as string) ?? 'Shop'
  document.title = `${t} · PC Shop Mgmt`
})

export default router
