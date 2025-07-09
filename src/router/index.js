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
import AddPlaceView from '@/views/AddPlaceView.vue'
import AdminPlacesView from "@/views/AdminPlacesView.vue";
import { getStoredUserData } from '@/features/authentication/services/auth-service';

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
      requiresAuth: true,
      requiresUser: true
    }
  },
  {
    path: '/place/:id',
    name: 'PlaceDetails',
    component: PlaceDetailsView,
    meta: {
      requiresAuth: true,
      requiresUser: true
    }
  },
  {
    path: '/history',
    name: 'history',
    component: VisitHistoryView,
    meta: {
      requiresAuth: true,
      requiresUser: true
    }
  },
  {
    path: '/favorites',
    name: 'favorites',
    component: FavoritesView,
    meta: {
      requiresAuth: true,
      requiresUser: true
    }
  },
  {
    path: '/admin/places',
    name: 'AdminPlaces',
    component: AdminPlacesView,
    meta: {
      requiresAuth: true,
      requiresAdmin: true
    }
  },
  {
    path: '/admin/add-place',
    name: 'AdminAddPlace',
    component: () => import('@/views/AddPlaceView.vue'),
    meta: {
      requiresAuth: true,
      requiresAdmin: true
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
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
  const requiresUser = to.matched.some(record => record.meta.requiresUser)

  await new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(() => {
      unsubscribe()
      resolve()
    })
  })

  const currentUser = auth.currentUser
  const cachedAuth = await authStorage.getAuthData()
  const userData = await getStoredUserData()

  const isAuthenticated = currentUser && cachedAuth
  const isAdmin = userData?.isAdmin || false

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

    if (isAdmin) {
      next('/admin/places')
    } else {
      next('/home')
    }
  } else if (requiresAdmin && !isAdmin) {
    logInfo('Acceso denegado: se requiere rol de administrador')
    next('/home')
  } else if (requiresUser && isAdmin) {
    logInfo('Administrador intentando acceder a ruta de usuario')
    next('/admin/places')
  } else {
    next()
  }
})

export default router