import { createRouter, createWebHistory } from 'vue-router'
// import AdminDashboard from '../views/AdminDashboard.vue' // 暂时禁用 - 有模板错误
import TestDashboard from '../views/TestDashboard.vue'
import SimpleAdmin from '../views/SimpleAdmin.vue'
import HelloWorld from '../views/HelloWorld.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: SimpleAdmin,
    },
    {
      path: '/hello',
      name: 'hello',
      component: HelloWorld,
    },
    {
      path: '/test',
      name: 'test-admin',
      component: TestDashboard,
    },
    // {
    //   path: '/admin',
    //   name: 'admin-dashboard',
    //   component: AdminDashboard,
    // },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router
