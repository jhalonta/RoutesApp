<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { logInfo, logError } from '@/utils/logger';
import Input from '../ui/Input.vue';
import Button from '../ui/Button.vue';

const router = useRouter();
const email = ref('');
const password = ref('');

const { login, loading, errorMessage } = useAuth();

const handleLogin = async () => {
  try {
    logInfo("Iniciando proceso de login");
    await login(email.value, password.value);
  } catch (error) {
    logError("Error en el inicio de sesión: " + error.message);
  }
};

const goToRegister = () => {
  router.push('/register');
};
</script>

<template>
  <form @submit.prevent="handleLogin" class="space-y-5">
    <Input
        v-model="email"
        id="email"
        type="email"
        placeholder="ejemplo@correo.com"
        label="Correo electrónico"
        icon="email"
        :error="errorMessage"
        required
    />

    <div>
      <div class="flex justify-between items-center mb-1">
        <label for="password" class="block text-sm font-medium text-[#C7B8E0]">Contraseña</label>
        <button type="button" class="text-xs text-[#2A8AD4] hover:text-[#7F63A0]">¿Olvidó su contraseña?</button>
      </div>

      <Input
          v-model="password"
          id="password"
          type="password"
          placeholder="••••••••"
          icon="password"
          :error="errorMessage"
          required
      />
    </div>

    <!-- Mensaje de error -->
    <div v-if="errorMessage" class="text-sm text-[#F4B740] bg-[#F4B740]/10 border border-[#F4B740]/20 p-2 rounded-lg">
      {{ errorMessage }}
    </div>

    <!-- Botón de inicio de sesión -->
    <Button
        type="submit"
        variant="primary"
        :loading="loading"
        :disabled="loading"
        :fullWidth="true"
    >
      {{ loading ? 'Iniciando...' : 'Comenzar' }}
    </Button>

    <!-- Separador -->
    <div class="relative my-5">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-[#3A3E4D]/50"></div>
      </div>
      <div class="relative flex justify-center text-sm">
        <span class="px-2 bg-[#1C1F26] text-[#A8BBCF]">o continúa con</span>
      </div>
    </div>

    <!-- Botón de Google -->
    <Button variant="secondary" :fullWidth="true">
      <svg class="h-5 w-5 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
      Google
    </Button>

    <!-- Texto de registro -->
    <div class="text-center mt-6">
      <p class="text-[#A8BBCF] text-sm">
        ¿No tienes una cuenta?
        <button
            @click="goToRegister"
            type="button"
            class="text-[#2A8AD4] hover:text-[#7F63A0] font-medium bg-transparent border-none cursor-pointer p-0"
        >
          Regístrate
        </button>
      </p>
    </div>
  </form>
</template>

<style scoped>

</style>