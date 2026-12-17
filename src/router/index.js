import { createRouter, createWebHistory } from 'vue-router'
import GardenView from '../views/GardenView.vue'
import CommunityView from '../views/CommunityView.vue'
import AboutView from '../views/AboutView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'garden', component: GardenView },
    { path: '/comunitat', name: 'community', component: CommunityView },
    { path: '/sobre', name: 'about', component: AboutView },
  ],
})

export default router
