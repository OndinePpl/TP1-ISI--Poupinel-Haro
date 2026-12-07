import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AddTrackView from '../views/AddTrackView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/add',
    name: 'add',
    component: AddTrackView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router