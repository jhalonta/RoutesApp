import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WelcomeView from "@/views/WelcomeView.vue"
import LoginView from "@/views/LoginView.vue"
import RegisterView from "@/views/RegisterView.vue"
import { auth } from '@/services/firebase-config'
import { logInfo } from '@/utils/logger'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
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
    }
  ],
})

// Protección de rutas
router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth) {
    // Esperar a que Firebase resuelva el estado de autenticación
    const currentUser = auth.currentUser

    // Si el usuario no está autenticado, redirigir a login
    if (!currentUser) {
      logInfo('Acceso denegado a ruta protegida: usuario no autenticado')
      next('/login')
    } else {
      // Usuario autenticado, permitir acceso
      logInfo('Acceso concedido a ruta protegida')
      next()
    }
  } else {
    // Ruta no protegida, permitir acceso
    next()
  }
})

export default router
