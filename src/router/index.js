import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WelcomeView from "@/views/WelcomeView.vue"
import LoginView from "@/views/LoginView.vue"
import RegisterView from "@/views/RegisterView.vue"
import PlaceDetailsView from "@/views/PlaceDetailsView.vue"
import VisitHistoryView from '@/views/VisitHistoryView.vue'
import FavoritesView from '@/views/FavoritesView.vue'
import { auth } from '@/services/firebase-config'
import { logInfo } from '@/utils/logger'
import authStorage from '@/storage/auth-storage'

const ENABLE_TRAINING = true;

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
    meta: {
      requiresGuest: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: {
      requiresGuest: true
    }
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
  },
  {
    path: '/history',
    name: 'history',
    component: VisitHistoryView,
    meta: { requiresAuth: true }
  },
  {
    path: '/favorites',
    name: 'favorites',
    component: FavoritesView,
    meta: { requiresAuth: true }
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
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest)

  await new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(() => {
      unsubscribe()
      resolve()
    })
  })

  const currentUser = auth.currentUser
  const cachedAuth = await authStorage.getAuthData()

  const isAuthenticated = currentUser && cachedAuth

  // Si Firebase tiene sesión pero no hay token local, cerrar sesión
  if (currentUser && !cachedAuth) {
    logInfo('Token local expirado, cerrando sesión')
    await auth.signOut()
    await authStorage.clearAuthData()
  }

  if (requiresAuth && !isAuthenticated) {
    logInfo('Acceso denegado a ruta protegida: usuario no autenticado')
    next('/login')
  } else if (requiresGuest && isAuthenticated) {
    logInfo('Usuario autenticado intentando acceder a ruta de invitados')
    next('/home')
  } else {
    next()
  }
})

export default router