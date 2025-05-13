<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { logInfo, logError } from '@/utils/logger';
import Input from '../ui/Input.vue';
import Button from '../ui/Button.vue';

const router = useRouter();
const nombre = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');

const { register, loading, errorMessage } = useAuth();

const passwordError = ref('');
const confirmPasswordError = ref('');

const passwordMatch = computed(() => {
  if (!confirmPassword.value) return true;
  const match = password.value === confirmPassword.value;
  confirmPasswordError.value = match ? '' : 'Las contraseñas no coinciden';
  return match;
});

const validateForm = () => {
  let isValid = true;

  if (!nombre.value) {
    isValid = false;
  }

  if (!email.value) {
    isValid = false;
  }

  if (password.value.length < 6) {
    passwordError.value = 'La contraseña debe tener al menos 6 caracteres';
    isValid = false;
  } else {
    passwordError.value = '';
  }

  if (!passwordMatch.value) {
    isValid = false;
  }

  return isValid;
};

const handleRegistro = async () => {
  try {
    if (!validateForm()) return;

    logInfo("Iniciando proceso de registro");
    await register(nombre.value, email.value, password.value);
  } catch (error) {
    logError("Error en el registro: " + error.message);
  }
};

const goToLogin = () => {
  router.push('/login');
};
</script>

<template>
  <form @submit.prevent="handleRegistro" class="space-y-4">
    <Input
        v-model="nombre"
        id="nombre"
        type="text"
        placeholder="Tu nombre"
        label="Nombre"
        icon="user"
        required
    />

    <Input
        v-model="email"
        id="email"
        type="email"
        placeholder="ejemplo@correo.com"
        label="Correo electrónico"
        icon="email"
        required
    />

    <Input
        v-model="password"
        id="password"
        type="password"
        placeholder="Mínimo 6 caracteres"
        label="Contraseña"
        icon="password"
        :error="passwordError"
        required
    />

    <Input
        v-model="confirmPassword"
        id="confirmPassword"
        type="password"
        placeholder="Confirma tu contraseña"
        label="Confirmar contraseña"
        icon="password"
        :error="confirmPasswordError"
        required
    />

    <!-- Mensaje de error -->
    <div v-if="errorMessage" class="text-sm text-[#F4B740] bg-[#F4B740]/10 border border-[#F4B740]/20 p-2 rounded-lg">
      {{ errorMessage }}
    </div>

    <!-- Botón de registro -->
    <Button
        type="submit"
        variant="primary"
        :loading="loading"
        :disabled="loading"
        :fullWidth="true"
        class="mt-2"
    >
      {{ loading ? 'Registrando...' : 'Registrarme' }}
    </Button>

    <!-- Texto de login -->
    <div class="text-center mt-6">
      <p class="text-[#A8BBCF] text-sm">
        ¿Ya tienes una cuenta?
        <button
            type="button"
            @click="goToLogin"
            class="text-[#2A8AD4] hover:text-[#7F63A0] font-medium bg-transparent border-none cursor-pointer p-0"
        >
          Iniciar sesión
        </button>
      </p>
    </div>
  </form>
</template>

<style scoped>

</style>