import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Landing',
    component: () => import('../views/LandingPage.vue'),
    meta: { title: 'NexusForge — RTS Tactical Simulator' }
  },
  {
    path: '/build-order',
    name: 'BuildOrder',
    component: () => import('../views/BuildOrderView.vue'),
    meta: { title: 'Build Order Planner — NexusForge' }
  },
  {
    path: '/tactical-map',
    name: 'TacticalMap',
    component: () => import('../views/TacticalMapView.vue'),
    meta: { title: 'Tactical Sandbox — NexusForge' }
  },
  {
    path: '/library',
    name: 'Library',
    component: () => import('../views/ScenarioLibrary.vue'),
    meta: { title: 'Scenario Library — NexusForge' }
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Update page title on navigation
router.beforeEach((to) => {
  document.title = to.meta.title || 'NexusForge'
})

export default router
