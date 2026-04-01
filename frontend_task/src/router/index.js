import { authguard } from '@/middleware/authGuard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/',
      name: 'signup',
      component: () => import('../views/SignupView.vue'),
    },
    {
      path: '/events',
      name: 'events',
      component: () => import('../views/EventsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/event/createEvent',
      name: 'createEvent',
      component: () => import('../views/CreateEventView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/booking-success',
      name: 'BookingSuccess',
      component: () => import('@/views/BookingSuccess.vue'),
      props: true,
      meta: { requiresAuth: true },
    },
    {
      path: '/analytics',
      name: 'analytics',
      component: () => import('@/views/AnalyticsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/validate-ticket',
      name: 'validate',
      component: () => import('@/views/ValidateView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin/analytics',
      name: 'analytics',
      component: () => import('@/views/AnalyticsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/my-tickets',
      name: 'inbox',
      component: () => import('@/components/inbox.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach(authguard)

export default router
