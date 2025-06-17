<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { logInfo } from '@/utils/logger';

const router = useRouter();
const showElements = ref(false);
const showButton = ref(false);
const isLoading = ref(false);

const goToLogin = () => {
  isLoading.value = true;
  document.getElementById('button-container').classList.add('clicked');
  logInfo("Iniciando navegación a login");

  setTimeout(() => {
    router.push('/login');
  }, 800);
};

onMounted(() => {
  setTimeout(() => {
    showElements.value = true;

    setTimeout(() => {
      showButton.value = true;
    }, 800);
  }, 300);
});
</script>

<template>
  <div class="relative flex items-center justify-center min-h-screen bg-[#0D1119] overflow-hidden">
    <!-- Capa de fondo con gradientes sutiles -->
    <div class="absolute inset-0 bg-[#0D1119]"></div>

    <!-- Formas difuminadas -->
    <div class="absolute -top-1/2 left-0 w-full h-full rounded-full opacity-20 bg-gradient-to-b from-[#4B2B6E] to-transparent blur-[120px]"></div>
    <div class="absolute top-0 -right-1/4 w-2/3 h-full rounded-full opacity-10 bg-gradient-to-l from-[#1C5690] to-transparent blur-[100px]"></div>
    <div class="absolute -bottom-1/4 -left-1/4 w-2/3 h-2/3 rounded-full opacity-10 bg-gradient-to-tr from-[#5E3B71] to-transparent blur-[120px]"></div>

    <!-- Efecto sutil de vignette -->
    <div class="absolute inset-0 bg-gradient-radial from-transparent to-[#0B0F18] opacity-80"></div>

    <!-- Contenedor principal -->
    <div class="relative z-10 w-full max-w-xl px-6 py-10">
      <div
          class="transition-all duration-1200 ease-out transform"
          :class="showElements ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'"
      >
        <!-- Logo -->
        <div class="flex items-center justify-center mb-20">
          <div class="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-gradient-to-br from-[#1C1F26] to-[#141822] border border-[#3A3E4D]/20 shadow-lg flex items-center justify-center overflow-hidden relative">
            <!-- Destellos sutiles en el logo -->
            <div class="absolute -top-10 -left-10 w-16 h-16 bg-[#5E3B71]/30 blur-xl rounded-full"></div>
            <div class="absolute -bottom-10 -right-10 w-16 h-16 bg-[#2A8AD4]/20 blur-xl rounded-full"></div>

            <!-- Icono -->
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 md:h-10 md:w-10 text-[#A8BBCF] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
        </div>

        <!-- Título principal con efecto de degradado -->
        <div class="text-center mb-24">
          <h2 class="text-[#C7B8E0] text-lg md:text-xl mb-4 font-light tracking-wider opacity-90">Welcome to</h2>
          <h1 class="text-[#E2E8F0] text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            JHON'S <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4]">Routes</span>
          </h1>
        </div>

        <!-- Botón de acción -->
        <div
            id="button-container"
            class="transition-all duration-700 ease-out transform flex justify-center mt-20"
            :class="showButton ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'"
        >
          <button
              @click="goToLogin"
              class="group relative flex items-center justify-center gap-3 px-8 py-4 min-w-[180px] rounded-lg bg-gradient-to-br from-[#1A202F] to-[#141822] border border-[#3A3E4D]/30 hover:border-[#5E3B71]/40 transition-all duration-300"
              :disabled="isLoading"
          >
            <span class="text-[#E2E8F0] text-lg font-medium">Comenzar</span>

            <div v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-b-transparent border-[#7F63A0] rounded-full"></div>
            <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-[#7F63A0] transition-all duration-300 transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>

            <!-- Efectos de hover -->
            <div class="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 bg-gradient-to-r from-[#5E3B71]/5 to-[#2A8AD4]/5"></div>

            <!-- Sutil brillo en el borde -->
            <div class="absolute -inset-[1px] rounded-lg opacity-0 group-hover:opacity-100 blur-sm transition-all duration-300 bg-gradient-to-r from-[#7F63A0]/20 via-[#2A8AD4]/20 to-[#7F63A0]/20"></div>
          </button>
        </div>

        <!-- Texto de copyright con opacidad reducida -->
        <div class="mt-20 text-center">
          <p class="text-[#6A7280] text-sm">© 2025 JHON'S Routes. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Estilos para el fondo con gradiente radial */
.bg-gradient-radial {
  --tw-gradient-from: transparent;
  --tw-gradient-to: #0B0F18;
  background-image: radial-gradient(circle, var(--tw-gradient-from), var(--tw-gradient-to));
}

/* Animación para el botón cuando se hace clic */
button.clicked {
  transform: scale(1.2);
  opacity: 0;
  transition: all 0.8s ease-out;
}

/* Animaciones sutiles para el brillo */
@keyframes pulse-glow {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.3; }
}

/* Añadir animación a los elementos de brillo */
.bg-gradient-to-b, .bg-gradient-to-l, .bg-gradient-to-tr {
  animation: pulse-glow 8s infinite;
}
</style>