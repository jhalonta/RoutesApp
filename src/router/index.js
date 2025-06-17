import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WelcomeView from "@/views/WelcomeView.vue"
import LoginView from "@/views/LoginView.vue"
import RegisterView from "@/views/RegisterView.vue"
import PlaceDetailsView from "@/views/PlaceDetailsView.vue"
import { auth } from '@/services/firebase-config'
import { logInfo } from '@/utils/logger'

const ENABLE_TRAINING = true; // Cambiar a false para producción

const routes = [
  {
    path: '/',
    name: 'Welcome',
    component: WelcomeView,
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
  },
  {
    path: '/home',
    name: 'Home',
    component: HomeView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/place/:id',
    name: 'PlaceDetails',
    component: PlaceDetailsView,
    meta: {
      requiresAuth: true
    }
  }
];

if (ENABLE_TRAINING) {
  routes.push({
    path: '/training',
    name: 'Training',
    component: () => import('@/views/TrainingView.vue')
  });
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth) {
    const currentUser = auth.currentUser

    if (!currentUser) {
      logInfo('Acceso denegado a ruta protegida: usuario no autenticado')
      next('/login')
    } else {
      logInfo('Acceso concedido a ruta protegida')
      next()
    }
  } else {
    next()
  }
})

export default router