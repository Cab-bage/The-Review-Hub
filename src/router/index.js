import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ReviewDetail from '../views/ReviewDetail.vue'
import ReviewNew from '../views/ReviewNew.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/review/:id',
    name: 'ReviewDetail',
    component: ReviewDetail
  },
  {
    path: '/new',
    name: 'ReviewNew',
    component: ReviewNew
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
