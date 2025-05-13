<script setup>
import { useRouter } from 'vue-router';
import LoginForm from '@/features/authentication/components/form/LoginForm.vue';
import { logInfo } from '@/utils/logger';

const router = useRouter();

logInfo("Vista de login cargada");
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0D1119] text-[#E2E8F0]">
    <!-- Fondo decorativo -->
    <div class="absolute inset-0 overflow-hidden">
      <!-- Formas difuminadas -->
      <div class="absolute -top-1/2 left-0 w-full h-full rounded-full opacity-20 bg-gradient-to-b from-[#4B2B6E] to-transparent blur-[120px]"></div>
      <div class="absolute top-0 -right-1/4 w-2/3 h-full rounded-full opacity-10 bg-gradient-to-l from-[#1C5690] to-transparent blur-[100px]"></div>
      <div class="absolute -bottom-1/4 -left-1/4 w-2/3 h-2/3 rounded-full opacity-10 bg-gradient-to-tr from-[#5E3B71] to-transparent blur-[120px]"></div>

      <!-- Efecto sutil de vignette -->
      <div class="absolute inset-0 bg-vignette"></div>
    </div>

    <div class="relative z-10 w-full max-w-md px-6 py-6">
      <!-- Logo -->
      <div class="flex justify-center mb-8">
        <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-[#1C1F26] to-[#141822] border border-[#3A3E4D]/20 shadow-lg flex items-center justify-center overflow-hidden relative">
          <div class="absolute -top-10 -left-10 w-16 h-16 bg-[#5E3B71]/30 blur-xl rounded-full"></div>
          <div class="absolute -bottom-10 -right-10 w-16 h-16 bg-[#2A8AD4]/20 blur-xl rounded-full"></div>

          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[#A8BBCF] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
      </div>

      <!-- Encabezado mejorado -->
      <div class="text-center mb-8 login-header">
        <h1 class="text-3xl md:text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-[#A8BBCF] via-[#E2E8F0] to-[#A8BBCF] glow-text">
          Iniciar Sesión
        </h1>
        <div class="relative">
          <p class="text-[#7F63A0] text-lg font-medium">
            Accede a <span class="text-[#2A8AD4] font-bold">JHON'S Routes</span>
          </p>
          <!-- Línea decorativa debajo del subtítulo -->
          <div class="h-0.5 w-24 bg-gradient-to-r from-transparent via-[#7F63A0] to-transparent mx-auto mt-3"></div>
        </div>
      </div>

      <!-- Formulario -->
      <div class="bg-[#1C1F26] backdrop-filter backdrop-blur-sm rounded-2xl shadow-xl border border-[#3A3E4D]/20 p-6">
        <LoginForm />
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-vignette {
  background: radial-gradient(circle, transparent 0%, rgba(11, 15, 24, 0.8) 100%);
}

.login-header h1 {
  text-shadow: 0 0 15px rgba(42, 138, 212, 0.5);
  letter-spacing: 0.5px;
}

.glow-text {
  animation: glow 3s ease-in-out infinite;
}

@keyframes glow {
  0%, 100% {
    text-shadow: 0 0 5px rgba(168, 187, 207, 0.3);
  }
  50% {
    text-shadow: 0 0 20px rgba(42, 138, 212, 0.5);
  }
}

/* Animaciones sutiles para los degradados */
@keyframes pulse-subtle {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.2; }
}

.bg-gradient-to-b, .bg-gradient-to-l, .bg-gradient-to-tr {
  animation: pulse-subtle 8s infinite ease-in-out;
}
</style>