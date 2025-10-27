import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import type { RouteLocationNormalized } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/watch/:id',
    name: 'Watch',
    component: () => import('../views/WatchView.vue'),
    props: true
  },
  {
    path: '/search',
    name: 'Search',
    component: HomeView,
    props: (route: RouteLocationNormalized) => ({ searchQuery: route.query.q })
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router