import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import AtlasPage from '@/pages/AtlasPage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/atlas',
    name: 'atlas',
    component: AtlasPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
