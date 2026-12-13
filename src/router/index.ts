import { createRouter, createWebHistory } from 'vue-router'
import MariageHomeView from '../views/MariageHomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: MariageHomeView,
    },
    {
      path: '/nos-couleurs',
      name: 'nos-couleurs',
      component: () => import('../views/NosCouleursView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router
