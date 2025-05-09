<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { auth } from '@/services/firebase-config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { logInfo, logError } from '@/utils/logger';

const router = useRouter();
const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');
const showPassword = ref(false);

const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = 'Por favor ingrese email y contraseña';
    return;
  }

  loading.value = true;
  errorMessage.value = '';

  try {
    await signInWithEmailAndPassword(auth, email.value, password.value);
    logInfo('Usuario ha iniciado sesión correctamente');
    router.push('/home');
  } catch (error) {
    logError('Error en inicio de sesión: ' + error.message);

    if (error.code === 'auth/invalid-credential') {
      errorMessage.value = 'Email o contraseña incorrectos';
    } else if (error.code === 'auth/too-many-requests') {
      errorMessage.value = 'Demasiados intentos fallidos. Inténtelo más tarde';
    } else {
      errorMessage.value = 'Error al iniciar sesión. Por favor intente nuevamente';
    }
  } finally {
    loading.value = false;
  }
};

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-white">
    <!-- Fondo decorativo -->
    <div class="absolute inset-0 overflow-hidden">
      <!-- Grid futurista -->
      <div class="absolute inset-0 bg-grid opacity-10"></div>

      <!-- Círculos decorativos -->
      <div class="absolute -top-20 -left-20 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
      <div class="absolute -bottom-40 -right-20 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>

      <!-- Línea decorativa -->
      <div class="absolute top-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-300/30 to-transparent"></div>
    </div>

    <div class="relative z-10 w-full max-w-md px-6 py-12">
      <!-- Encabezado -->
      <div class="text-center mb-10">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">Iniciar Sesión</h1>
        <p class="text-gray-500">Accede a JHON'S Routes</p>
      </div>

      <!-- Formulario -->
      <div class="bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-8">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Campo de email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                  id="email"
                  v-model="email"
                  type="email"
                  placeholder="ejemplo@correo.com"
                  class="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                  :class="{'border-red-300': errorMessage}"
                  required
              />
            </div>
          </div>

          <!-- Campo de contraseña -->
          <div>
            <div class="flex justify-between items-center mb-1">
              <label for="password" class="block text-sm font-medium text-gray-700">Contraseña</label>
              <button type="button" class="text-xs text-blue-600 hover:text-blue-800">¿Olvidó su contraseña?</button>
            </div>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  class="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                  :class="{'border-red-300': errorMessage}"
                  required
              />
              <button
                  type="button"
                  @click="togglePasswordVisibility"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Mensaje de error -->
          <div v-if="errorMessage" class="text-sm text-red-600 bg-red-50 p-2 rounded-lg">
            {{ errorMessage }}
          </div>

          <!-- Botón de inicio de sesión -->
          <button
              type="submit"
              class="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              :disabled="loading"
          >
            <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? 'Iniciando sesión...' : 'Iniciar sesión' }}</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-grid {
  background-image:
      linear-gradient(to right, rgba(59, 130, 246, 0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}

input {
  transition: all 0.2s ease-in-out;
}

input:focus {
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

button {
  transition: all 0.2s ease;
}

button:active:not(:disabled) {
  transform: scale(0.98);
}
</style>